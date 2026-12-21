import Link from "next/link";

import { Pagination } from "@/components/molecules/Pagination";
import { Badge } from "@/components/atoms/Badge";
import { Input } from "@/components/atoms/Input";
import { Select } from "@/components/atoms/Select";
import { SubmitButton } from "@/components/atoms/SubmitButton";
import { Text } from "@/components/atoms/Text";
import { FormField } from "@/components/molecules/FormField";
import { ROUTES } from "@/constants/routes";
import { AutoFilterForm } from "@/features/admin-filters/components/AutoFilterForm";
import type { CourseStudentsTableProps } from "@/features/courses/components/CourseStudentsTable/types/course-students-table.types";
import { COURSE_ENROLLMENT_STATUS_LABELS } from "@/features/courses/constants/course.constants";
import {
  grantCourseAccessAction,
  revokeCourseAccessAction,
} from "@/features/courses/mutations/course-enrollment.actions";
import { formatCoursePrice } from "@/features/courses/utils/course-formatters";
import { ProgressBar } from "@/features/progress/components/ProgressBar";

export function CourseStudentsTable({
  course,
  people,
  query,
  students,
}: CourseStudentsTableProps) {
  return (
    <div className="space-y-7">
      <AutoFilterForm defaults={{}}>
        <FormField label="Buscar persona para habilitar acceso" name="q">
          <Input defaultValue={query} id="q" name="q" placeholder="Documento, nombre o correo" />
        </FormField>
      </AutoFilterForm>

      {people.length ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Resultados</h2>
          {people.map((person) => (
            <form
              action={grantCourseAccessAction}
              className="grid gap-3 rounded-2xl border bg-white p-4 lg:grid-cols-[minmax(0,1fr)_150px_150px_auto]"
              key={person.id}
            >
              <input name="course_id" type="hidden" value={course.id} />
              <input name="person_id" type="hidden" value={person.id} />
              <div>
                <Link className="font-semibold text-cci-950 hover:underline" href={`${ROUTES.adminParticipants}/${person.id}`}>{person.first_names} {person.last_names}</Link>
                <Text size="sm">{person.document_number} · {person.email}</Text>
                {!person.has_account ? <Badge variant="warning">Sin cuenta Campus</Badge> : null}
              </div>
              <Select name="registration_type">
                <option value="general">General</option>
                <option value="member">Asociado</option>
              </Select>
              <Input
                min="0"
                name="price_snapshot"
                placeholder="Precio automático"
                step="0.01"
                type="number"
              />
              <SubmitButton className="w-full lg:w-auto" pendingLabel="Habilitando…">Habilitar</SubmitButton>
            </form>
          ))}
        </div>
      ) : null}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Matrículas ({students.total})</h2>
        <form method="get" className="grid gap-3 sm:grid-cols-[1fr_12rem_auto]">
          {query ? <input type="hidden" name="q" value={query} /> : null}
          <Input name="alumno" type="search" defaultValue={students.term} aria-label="Buscar alumno matriculado" placeholder="Nombre, documento o correo del alumno" />
          <Select name="estado" defaultValue={students.status ?? ""} aria-label="Estado de matrícula">
            <option value="">Todos los estados</option>
            {Object.entries(COURSE_ENROLLMENT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
          <button type="submit" className="min-h-11 rounded-xl bg-cci-900 px-4 text-white">Filtrar matrículas</button>
        </form>
        {!students.items.length ? <Text>No se encontraron matrículas en esta página.</Text> : null}
        {students.items.map((student) => (
          <div className="rounded-2xl border border-cci-100 bg-white p-4" key={student.enrollmentId}>
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 flex-1">
                <Link className="font-semibold text-cci-950 hover:underline" href={`${ROUTES.adminParticipants}/${student.person.id}`}>
                  {student.person.first_names} {student.person.last_names}
                </Link>
                <Text size="sm">{student.person.document_number} · {student.person.email}</Text>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant={student.status === "active" ? "success" : "warning"}>
                    {COURSE_ENROLLMENT_STATUS_LABELS[student.status]}
                  </Badge>
                  <Badge>{student.registrationType === "member" ? "Asociado" : "General"}</Badge>
                  <Badge>{formatCoursePrice(student.priceSnapshot)}</Badge>
                </div>
                <ProgressBar
                  className="mt-4 max-w-md"
                  label="Seguimiento académico"
                  value={student.progressPercent}
                />
              </div>
              {student.status !== "revoked" ? (
                <form action={revokeCourseAccessAction} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <input name="course_id" type="hidden" value={course.id} />
                  <input name="enrollment_id" type="hidden" value={student.enrollmentId} />
                  <Input
                    aria-label="Motivo de revocación"
                    name="reason"
                    placeholder="Motivo"
                    required
                  />
                  <SubmitButton className="w-full sm:w-auto" pendingLabel="Revocando…" variant="secondary">Revocar</SubmitButton>
                </form>
              ) : (
                <Text size="sm">{student.revocationReason}</Text>
              )}
            </div>
          </div>
        ))}
        <Pagination page={students.page} pageCount={students.pages} pathname={`${ROUTES.adminCourses}/${course.id}/alumnos`}
          searchParams={{ q: query, alumno: students.term, estado: students.status }} />
      </div>
    </div>
  );
}
