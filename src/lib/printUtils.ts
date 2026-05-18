
export const printElement = (elementId: string) => {
  const content = document.getElementById(elementId);
  if (!content) {
    console.error(`Element with id ${elementId} not found`);
    alert("Data laporan tidak ditemukan.");
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert("Mohon izinkan popup untuk mencetak laporan.");
    return;
  }

  // Get current styles
  const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map(style => style.outerHTML)
    .join('\n');

  printWindow.document.write(`
    <html>
      <head>
        <title>Cetak Laporan - TaskMate</title>
        ${styles}
        <style>
          @media print {
            .no-print { display: none !important; }
            body { background: white !important; color: black !important; padding: 20px !important; }
          }
          body { font-family: sans-serif; padding: 40px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f8f9fa; }
        </style>
      </head>
      <body>
        ${content.innerHTML}
        <script>
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
};
