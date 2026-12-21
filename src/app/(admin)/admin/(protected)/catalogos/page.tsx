import Link from "next/link";

import { getCurrentAccount } from "@/features/auth/queries/get-current-account";
import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ROUTES } from "@/constants/routes";
import {
  CATALOG_DESCRIPTIONS,
  CATALOG_KINDS,
  CATALOG_ROUTE_SEGMENTS,
  CATALOG_TITLES,
} from "@/features/catalogs/constants/catalog.constants";

export default async function CatalogsPage() {
  const account = await getCurrentAccount();
  return (
    <div className="space-y-7">
      <SectionHeading
        description="Centraliza la información repetitiva para crear actividades y cursos con menos trabajo."
        eyebrow="Datos reutilizables"
        title="Catálogos"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {account?.role === "administrator" ? (
          <Link className="rounded-3xl border border-cci-100 bg-white p-6 shadow-sm hover:border-cci-300" href="/admin/catalogos/imagenes">
            <Heading level={3}>Imágenes sin referencias</Heading>
            <Text className="mt-2" size="sm">Consulta los archivos temporales e históricos y su conservación.</Text>
          </Link>
        ) : null}
        {CATALOG_KINDS.map((kind) => (
          <Link
            className="group rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-300 hover:shadow-lg"
            href={`/admin/catalogos/${CATALOG_ROUTE_SEGMENTS[kind]}`}
            key={kind}
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-cci-lime font-bold text-cci-950">→</span>
            <Heading className="mt-5 group-hover:text-cci-700" level={3}>{CATALOG_TITLES[kind]}</Heading>
            <Text className="mt-2" size="sm">{CATALOG_DESCRIPTIONS[kind]}</Text>
          </Link>
        ))}
        <Link
          className="group rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-300 hover:shadow-lg"
          href={ROUTES.adminCertificateTemplates}
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-cci-lime font-bold text-cci-950" aria-hidden="true">→</span>
          <Heading className="mt-5 group-hover:text-cci-700" level={3}>Tipos de certificados</Heading>
          <Text className="mt-2" size="sm">Modelos de participación, ponentes y cursos con sus fondos, textos y firmas.</Text>
        </Link>
        {account?.role === "administrator" ? (
          <Link
            className="group rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-300 hover:shadow-lg"
            href="/admin/asociados"
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-cci-lime font-bold text-cci-950">→</span>
            <Heading className="mt-5 group-hover:text-cci-700" level={3}>Padrón de asociados</Heading>
            <Text className="mt-2" size="sm">Reemplaza los RUC activos desde Excel con vista previa y auditoría.</Text>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
