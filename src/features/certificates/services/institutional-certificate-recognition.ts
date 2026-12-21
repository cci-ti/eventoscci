import type { CertificateDocumentFonts, CertificateDocumentInput, CertificateTextRun } from "@/features/certificates/types/certificate.types";
import { resolveCertificateRecognition } from "@/features/certificates/utils/certificate-design-text";
import { fitCertificateText } from "@/features/certificates/utils/certificate-pdf-layout";

const SPEAKER_WIDTH = 415;
const PARTICIPANT_WIDTH = 332;
const HOURS_FORMAT = new Intl.NumberFormat("es-PE");

function wrapRecognition(runs: CertificateTextRun[], size: number, maxWidth: number) {
  const words = runs.flatMap(({ text, font }) => text.normalize("NFC").trim().split(/\s+/).map((word) => ({ word, font })));
  const lines: CertificateTextRun[][] = [];
  let line: CertificateTextRun[] = [];
  let width = 0;
  for (const { word, font } of words) {
    const segment = line.length ? " " + word : word;
    const segmentWidth = font.widthOfTextAtSize(segment, size);
    if (line.length && width + segmentWidth > maxWidth) {
      lines.push(line);
      line = [{ text: word, font }];
      width = font.widthOfTextAtSize(word, size);
      continue;
    }
    const previous = line.at(-1);
    if (previous?.font === font) previous.text += segment;
    else line.push({ text: segment, font });
    width += segmentWidth;
  }
  if (line.length) lines.push(line);
  return lines;
}

function fitRuns(runs: CertificateTextRun[], maxWidth: number, preferred: number) {
  const size = Math.min(...runs.map(({ text, font }) =>
    fitCertificateText(text, font, maxWidth, 9, preferred, 12, "El reconocimiento")[1]));
  return { size, lines: wrapRecognition(runs, size, maxWidth) };
}

export function getInstitutionalRecognition(input: CertificateDocumentInput, fonts: CertificateDocumentFonts, dense: boolean, compact = false) {
  const { regular, bold } = fonts;
  const preferred = compact ? 12 : dense ? 13 : 15;
  const wideWidth = compact ? 460 : SPEAKER_WIDTH;
  const title = input.title.trim();
  const finalTitle = /[.!?…]$/.test(title) ? title : title.replace(/,+$/, "") + ".";
  if (input.recipientType === "speaker") {
    const role = input.condition?.trim() || "ponente";
    const recognition = `En reconocimiento a su valiosa participación como ${role.toLowerCase() === "ponente" ? "ponente" : role} en:`;
    return fitRuns([{ text: recognition, font: regular },
      { text: finalTitle, font: bold }], wideWidth, preferred);
  }

  const hours = input.academicHours;
  const duration = hours === null ? null : `${HOURS_FORMAT.format(hours)} ${hours === 1 ? "hora lectiva" : "horas lectivas"}.`;
  if (input.recognition?.trim()) {
    const recognition = resolveCertificateRecognition(input.recognition, input.condition?.trim() || "Participó", title);
    const body = fitRuns([{ text: recognition, font: regular }], wideWidth, preferred);
    if (!duration) return body;
    return { size: body.size, lines: [...body.lines, [{ text: duration, font: regular }]] };
  }

  // Denser certificates need wider text lines to reserve room for the second signature row.
  const introduction = { text: "Por haber participado satisfactoriamente en:", font: regular };
  const titleRuns = [{ text: duration ? title.replace(/[.,]+$/, "") + "," : finalTitle, font: bold }];
  if (duration) titleRuns.push({ text: "con una duración de", font: regular });
  const durationRuns = duration ? [{ text: duration, font: regular }] : [];
  if (compact) return fitRuns([introduction, ...titleRuns, ...durationRuns], wideWidth, preferred);

  const body = fitRuns(titleRuns, dense ? wideWidth : PARTICIPANT_WIDTH, preferred);
  const lines = [[introduction], ...body.lines];
  if (durationRuns.length) lines.push(durationRuns);
  return { size: body.size, lines };
}
