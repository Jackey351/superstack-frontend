export async function downloadImage({
  fetchUrl,
  fileName,
  mimeType,
  shareTitle,
}: {
  fetchUrl: () => Promise<string | null | undefined>;
  fileName: string;
  mimeType: string;
  shareTitle?: string;
}) {
  // safari's bug, must export at least twice
  let prevUrl: string | null | undefined = '';
  let url: string | null | undefined = '';
  let count = 0;
  let sameCount = 0;
  while (prevUrl !== url || !prevUrl || !url || sameCount < 2) {
    if (prevUrl === url) {
      sameCount++;
    } else {
      sameCount = 0;
    }
    if (count > 20) {
      throw new Error('Failed to download image');
    }
    count++;
    prevUrl = url;
    url = await fetchUrl();
  }

  const blob = await fetch(url).then((res) => res.blob());

  const file = new File([blob], fileName, {
    type: mimeType,
  });

  const userAgent = navigator.userAgent;

  if (
    navigator.canShare &&
    navigator.canShare({ files: [file] }) &&
    /iPad|iPhone|iPod|android|Android/.test(userAgent)
  ) {
    await navigator.share({
      files: [file],
      title: shareTitle ?? 'Download Image',
    });
  } else {
    // Fallback method for devices that do not support Web Share API
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
}

export async function copyImage({
  fetchUrl,
  mimeType,
}: {
  fetchUrl: () => Promise<string | null | undefined>;
  mimeType: string;
}) {
  return navigator.clipboard.write([
    new ClipboardItem({
      [mimeType]: (async () => {
        // safari's bug, must export at least twice
        let prevUrl: string | null | undefined = '';
        let url: string | null | undefined = '';
        let sameCount = 0;
        let count = 0;
        while (prevUrl !== url || !prevUrl || !url || sameCount < 2) {
          if (prevUrl === url) {
            sameCount++;
          } else {
            sameCount = 0;
          }
          if (count > 20) {
            throw new Error('Failed to download image');
          }
          count++;
          prevUrl = url;
          url = await fetchUrl();
        }
        return fetch(url).then((res) => res.blob());
      })(),
    }),
  ]);
}
