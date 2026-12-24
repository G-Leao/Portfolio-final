// Baixa o currículo em PDF gerando o arquivo no navegador a partir do base64 embutido.
export async function downloadResume() {
  const { CURRICULO_PDF_BASE64 } = await import("@/assets/curriculoPdf");
  const binary = atob(CURRICULO_PDF_BASE64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "curriculo-gustavo-leao.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
