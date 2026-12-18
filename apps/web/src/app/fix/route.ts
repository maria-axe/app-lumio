import { NextResponse } from 'next/server';

export async function GET() {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0;url=/" />
  <title>Limpando cache do navegador...</title>
</head>
<body style="font-family:sans-serif;padding:2rem">
  Limpando cache antigo do localhost:3000 e redirecionando para o Lumio...
  <script>window.location.replace('/');</script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, must-revalidate',
      'Clear-Site-Data': '"cache", "storage"',
    },
  });
}
