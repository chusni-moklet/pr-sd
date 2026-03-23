import { Assignment } from '@/lib/types'

interface Props {
  assignment: Assignment
  showClass?: boolean
}

function isToday(dateStr: string) {
  const today = new Date()
  const d = new Date(dateStr)
  return d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
}

function isPast(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dateStr) < today
}

export default function AssignmentCard({ assignment, showClass }: Props) {
  const todayHighlight = isToday(assignment.due_date)
  const past = isPast(assignment.due_date)
  const subject = assignment.teacher_assignments?.subjects?.name ?? '-'
  const className = assignment.teacher_assignments?.classes?.name ?? '-'

  return (
    <div className={`rounded-lg shadow-md p-4 border-l-4 ${
      todayHighlight
        ? 'bg-yellow-50 border-yellow-400'
        : past
        ? 'bg-gray-50 border-gray-300 opacity-70'
        : 'bg-white border-blue-400'
    }`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
            {subject}
          </span>
          {showClass && (
            <span className="ml-2 text-xs font-semibold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">
              {className}
            </span>
          )}
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
          todayHighlight
            ? 'bg-yellow-400 text-yellow-900'
            : past
            ? 'bg-gray-200 text-gray-600'
            : 'bg-blue-100 text-blue-700'
        }`}>
          {todayHighlight ? '⚡ Hari Ini' : past ? 'Lewat' : '📅 ' + new Date(assignment.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      </div>
      <h3 className="font-bold text-gray-800 mt-2 text-base">{assignment.title}</h3>
      {assignment.description && (
        <p className="text-sm text-gray-600 mt-1">{assignment.description}</p>
      )}
      {!todayHighlight && !past && (
        <p className="text-xs text-gray-400 mt-2">
          Deadline: {new Date(assignment.due_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      )}
    </div>
  )
}
