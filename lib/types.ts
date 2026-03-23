export type Role = 'admin' | 'guru'
export type ExamType = 'harian' | 'tengah_semester' | 'semester'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Class {
  id: string
  name: string
}

export interface Subject {
  id: string
  name: string
}

export interface HomeroomTeacher {
  id: string
  class_id: string
  teacher_id: string
  classes?: Class
  users?: User
}

export interface TeacherAssignment {
  id: string
  teacher_id: string
  class_id: string
  subject_id: string
  users?: User
  classes?: Class
  subjects?: Subject
}

export interface Exam {
  id: string
  teacher_assignment_id: string
  title: string
  description: string
  exam_date: string
  exam_type: ExamType
  created_at: string
  teacher_assignments?: TeacherAssignment & {
    subjects?: Subject
    classes?: Class
    users?: User
  }
}

export interface Assignment {
  id: string
  teacher_assignment_id: string
  title: string
  description: string
  due_date: string
  created_at: string
  teacher_assignments?: TeacherAssignment & {
    subjects?: Subject
    classes?: Class
    users?: User
  }
}
