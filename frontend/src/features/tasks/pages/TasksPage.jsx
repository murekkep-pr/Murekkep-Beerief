import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Clock, Loader2, ChevronRight } from 'lucide-react';
import { briefApi } from '../../briefs/api/briefApi';
import { useSelector } from 'react-redux';

export default function TasksPage() {
  const user = useSelector((s) => s.auth.user);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);

  // "Görevlerim" = kullanıcının bizzat atandığı brief içi alt görevler
  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = () => {
    setLoading(true);
    briefApi
      .getMyTasks()
      .then((res) => setTasks(res || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleCompleteTask = async (task) => {
    const idForState = task.taskId || `assignment-${task.projectTeamMemberId}`;
    setCompleting(idForState);
    try {
      if (task.taskType === 'BriefAssignment') {
        await briefApi.completeMyWork(task.briefId);
      } else {
        await briefApi.toggleTask(task.briefId, task.taskId);
      }
      
      setTasks((prev) =>
        prev.map((t) => {
          const tId = t.taskId || `assignment-${t.projectTeamMemberId}`;
          return tId === idForState ? { ...t, isCompleted: !t.isCompleted } : t;
        })
      );
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(null);
    }
  };

  const pendingTasks = tasks.filter((t) => !t.isCompleted);
  const completedTasks = tasks.filter((t) => t.isCompleted);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Görevlerim</h2>
        <p className="text-sm text-gray-500 mt-1">
          Size atanmış aktif brief ve görevler.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-brand-lightBlue" size={32} />
        </div>
      ) : (
        <>
          {pendingTasks.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
              Üzerinize atanmış bekleyen iş yok 🎉
            </div>
          )}

          {/* Aktif Görevler */}
          {pendingTasks.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Yapılacaklar ({pendingTasks.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {pendingTasks.map((task) => {
                  const taskId = task.taskId || `assignment-${task.projectTeamMemberId}`;
                  return (
                    <div
                      key={taskId}
                      className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 relative group hover:border-brand-lightBlue transition-all"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded bg-gray-100 text-gray-600">
                          {task.briefCode}
                        </span>
                        {task.taskType === 'BriefAssignment' && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-700">
                            PROJE SORUMLULUĞU
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-800 text-base leading-snug mb-1">
                        {task.taskType === 'BriefAssignment' ? 'Genel Proje Hazırlığı & Teslimat' : task.taskTitle}
                      </h3>
                      <p className="text-xs font-medium text-brand-lightBlue mb-4">{task.briefName}</p>

                      <div className="mt-4 flex gap-2">
                        <Link
                          to={`/briefs/${task.briefId}`}
                          className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-brand-lightBlue transition underline"
                        >
                          Brief'e Git <ChevronRight size={12} />
                        </Link>
                        <button
                          onClick={() => handleCompleteTask(task)}
                          disabled={completing === taskId}
                          className="ml-auto flex items-center gap-1.5 text-xs font-medium text-brand-dark bg-gray-100 px-3 py-1.5 rounded border border-gray-200 hover:bg-gray-200 disabled:opacity-50"
                        >
                          <CheckSquare size={14} />
                          {completing === taskId ? 'İşleniyor...' : 'Tamamla'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tamamlananlar */}
          {completedTasks.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Bitirdiğim İşler ({completedTasks.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {completedTasks.map((task) => {
                  const taskId = task.taskId || `assignment-${task.projectTeamMemberId}`;
                  return (
                    <div
                      key={taskId}
                      className="bg-gray-50 p-4 rounded-xl border border-gray-100 opacity-70 flex justify-between items-center"
                    >
                      <div>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-green-100 text-green-700">
                          {task.briefCode}
                        </span>
                        <p className="mt-2 font-medium text-gray-600 text-sm line-through">
                          {task.taskType === 'BriefAssignment' ? 'Genel Proje Hazırlığı' : task.taskTitle}
                        </p>
                      </div>
                      <button
                          onClick={() => handleCompleteTask(task)}
                          className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded border border-gray-200 hover:bg-gray-100"
                        >
                          Geri Al
                        </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
