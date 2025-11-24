import React from 'react';
import { PlayCircle, Lock, CheckCircle2, Trophy, BookOpen, Clock, Award } from 'lucide-react';
import { COURSE_MODULES } from '../constants';

const Academy: React.FC = () => {
  return (
    <div className="animate-fade-in max-w-5xl mx-auto pb-20">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-white mb-3">Master Class</h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          From basics to financial freedom. A structured path to mastering the Wheel Strategy with Bitcoin.
        </p>
      </div>

      {/* Gamification Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/20 rounded-2xl p-6 flex items-center gap-4">
           <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
             <Trophy size={24} />
           </div>
           <div>
             <div className="text-2xl font-bold text-white">1,250</div>
             <div className="text-xs text-slate-400 uppercase tracking-wider">XP Points</div>
           </div>
        </div>
        <div className="bg-dark-800 border border-dark-700 rounded-2xl p-6 flex items-center gap-4">
           <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
             <BookOpen size={24} />
           </div>
           <div>
             <div className="text-2xl font-bold text-white">12/45</div>
             <div className="text-xs text-slate-400 uppercase tracking-wider">Lessons Completed</div>
           </div>
        </div>
        <div className="bg-dark-800 border border-dark-700 rounded-2xl p-6 flex items-center gap-4">
           <div className="w-12 h-12 rounded-full bg-accent-purple/20 text-accent-purple flex items-center justify-center shrink-0">
             <Award size={24} />
           </div>
           <div>
             <div className="text-2xl font-bold text-white">2</div>
             <div className="text-xs text-slate-400 uppercase tracking-wider">Certificates</div>
           </div>
        </div>
      </div>

      {/* Modules List */}
      <div className="space-y-8">
        {COURSE_MODULES.map((module) => (
          <div key={module.id} className="bg-dark-800 border border-dark-700 rounded-2xl overflow-hidden hover:border-dark-600 transition-colors">
            
            <div className="p-6 border-b border-dark-700/50 bg-dark-900/30 flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
              <div>
                <div className="text-xs font-bold text-accent-purple mb-1 uppercase tracking-wider">Module {module.id}</div>
                <h2 className="text-xl font-bold text-white">{module.title}</h2>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-400">
                 <div className="flex items-center gap-1.5">
                   <Clock size={16} />
                   {module.duration}
                 </div>
                 <div className="w-px h-4 bg-dark-700"></div>
                 <div className="flex items-center gap-1.5">
                   <PlayCircle size={16} />
                   {module.lessons.length} Lessons
                 </div>
              </div>
            </div>

            <div className="divide-y divide-dark-700/50">
              {module.lessons.map((lesson) => (
                <div 
                  key={lesson.id} 
                  className={`p-4 flex items-center justify-between transition-colors ${
                    lesson.locked 
                      ? 'opacity-50 cursor-not-allowed bg-dark-900/20' 
                      : 'hover:bg-dark-700/20 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      lesson.completed 
                        ? 'bg-green-500/20 text-green-500' 
                        : lesson.locked 
                          ? 'bg-dark-700 text-slate-500' 
                          : 'bg-blue-500/20 text-blue-500'
                    }`}>
                      {lesson.completed ? <CheckCircle2 size={16} /> : lesson.id.split('.')[1]}
                    </div>
                    <div>
                      <h4 className={`font-medium ${lesson.locked ? 'text-slate-500' : 'text-slate-200'}`}>
                        {lesson.title}
                      </h4>
                      <div className="text-xs text-slate-500 mt-0.5 md:hidden">
                        {lesson.duration}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <span className="text-xs text-slate-500 hidden md:block font-mono">{lesson.duration}</span>
                    {lesson.locked ? (
                      <Lock size={18} className="text-slate-600" />
                    ) : (
                      <button className="px-4 py-1.5 rounded-lg bg-dark-700 hover:bg-dark-600 text-white text-xs font-medium transition-colors">
                        {lesson.completed ? 'Review' : 'Start'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-12 text-center">
        <button className="px-8 py-4 rounded-xl bg-gradient-to-r from-accent-purple to-blue-600 text-white font-bold hover:shadow-lg hover:shadow-purple-900/20 transition-all">
          Continue Learning
        </button>
      </div>
    </div>
  );
};

export default Academy;