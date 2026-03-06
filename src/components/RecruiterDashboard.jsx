import { useState, useEffect } from 'react';
import { Search, Filter, ArrowUpRight, Award, Clock, Mail, Phone, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function RecruiterDashboard() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await fetch('/api/candidates');
      const data = await res.json();
      setCandidates(data);
    } catch (err) {
      console.error("Failed to fetch candidates", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Candidate Ranking</h1>
          <p className="text-gray-600">AI-powered ranking for Senior Full Stack Developer</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search skills or names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900/10 w-64"
            />
          </div>
          <button className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* List View */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />
            ))
          ) : filteredCandidates.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <p className="text-gray-500">No candidates found matching your criteria.</p>
            </div>
          ) : (
            filteredCandidates.map((candidate) => (
              <motion.div
                layoutId={`card-${candidate.id}`}
                key={candidate.id}
                onClick={() => setSelectedCandidate(candidate)}
                className={`p-5 bg-white rounded-xl border transition-all cursor-pointer group
                  ${selectedCandidate?.id === candidate.id 
                    ? 'border-gray-900 ring-1 ring-gray-900 shadow-md' 
                    : 'border-gray-100 hover:border-gray-300 shadow-sm'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg
                      ${candidate.score >= 80 ? 'bg-emerald-100 text-emerald-700' : 
                        candidate.score >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>
                      {Math.round(candidate.score)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                        {candidate.name}
                        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" />
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" /> {candidate.experience}y exp
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(candidate.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                    {candidate.skills.slice(0, 3).map(skill => (
                      <span key={skill} className="px-2 py-0.5 bg-gray-50 text-gray-600 text-[10px] font-medium rounded uppercase tracking-wider border border-gray-100">
                        {skill}
                      </span>
                    ))}
                    {candidate.skills.length > 3 && (
                      <span className="text-[10px] text-gray-400 font-medium px-1">+{candidate.skills.length - 3}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Detail View */}
        <div className="lg:col-span-1">
          <AnimatePresence mode="wait">
            {selectedCandidate ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="sticky top-8 bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden"
              >
                <div className="p-6 bg-gray-900 text-white">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center text-2xl font-bold">
                      {Math.round(selectedCandidate.score)}
                    </div>
                    <button 
                      onClick={() => setSelectedCandidate(null)}
                      className="text-white/60 hover:text-white"
                    >
                      &times;
                    </button>
                  </div>
                  <h2 className="text-2xl font-bold">{selectedCandidate.name}</h2>
                  <p className="text-white/60 text-sm mt-1">AI Match Score: {selectedCandidate.score}%</p>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <a href={`mailto:${selectedCandidate.email}`} className="flex items-center gap-2 text-xs text-gray-600 hover:text-blue-600">
                      <Mail className="w-4 h-4" /> {selectedCandidate.email}
                    </a>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone className="w-4 h-4" /> {selectedCandidate.phone || 'N/A'}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Award className="w-3 h-3" /> Professional Summary
                    </h4>
                    <p className="text-sm text-gray-700 leading-relaxed italic">
                      "{selectedCandidate.summary}"
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Top Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedCandidate.skills.map(skill => (
                        <span key={skill} className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2">
                    View Full Resume
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="sticky top-8 h-[400px] bg-gray-50 rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Search className="text-gray-400 w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900">No Candidate Selected</h3>
                <p className="text-sm text-gray-500 mt-2">Select a candidate from the list to view their AI-parsed details and match analysis.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
