import React from 'react';
import ReactDOMServer from 'react-dom/server';
import Logo from '@/public/logo.svg';
import { toast } from 'sonner';
import { toPng } from 'html-to-image';

export const createTempContainerWithLogo = (
  targetContainer: HTMLDivElement,
  dominantColor: string,
) => {
  if (!targetContainer) return null;

  const tempContainer = targetContainer.cloneNode(true) as HTMLDivElement;

  tempContainer.style.position = 'fixed';
  tempContainer.style.left = '0';
  tempContainer.style.top = '0px';
  tempContainer.style.zIndex = '-1000';
  tempContainer.style.pointerEvents = 'none';
  tempContainer.style.visibility = 'visible';
  tempContainer.style.opacity = '1';

  tempContainer.style.backgroundColor = '#111213'; // dark-950
  tempContainer.style.backgroundImage = dominantColor || '';
  tempContainer.style.width = '360px';
  tempContainer.style.paddingTop = '24px';
  tempContainer.style.fontFamily = 'Proxima Nova, sans-serif';

  const ensureStyles = (element: Element) => {
    if (element instanceof HTMLElement) {
      const computedStyle = window.getComputedStyle(element);
      if (
        computedStyle.color === 'rgba(0, 0, 0, 0)' ||
        computedStyle.color === 'transparent'
      ) {
        element.style.color = '#FAFAFA'; // slate-50
      }

      if (element.classList.contains('bg-dark-950')) {
        element.style.backgroundColor = '#111213';
      }
      if (element.classList.contains('bg-dark-900')) {
        element.style.backgroundColor = '#191A1B';
      }
      if (element.classList.contains('bg-dark-800')) {
        element.style.backgroundColor = '#1D1E21';
      }

      if (element.classList.contains('border-dark-800')) {
        element.style.borderColor = '#1D1E21';
      }
      if (element.classList.contains('border-dark-900')) {
        element.style.borderColor = '191A1B';
      }
    }

    Array.from(element.children).forEach((child) => ensureStyles(child));
  };

  ensureStyles(tempContainer);

  const mainContent = tempContainer.children[0];
  if (mainContent) {
    const logoDiv = document.createElement('div');
    logoDiv.style.marginTop = '20px';
    logoDiv.style.marginBottom = '20px';
    logoDiv.style.display = 'flex';
    logoDiv.style.justifyContent = 'center';
    logoDiv.style.alignItems = 'center';

    try {
      const logoHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(Logo, {
          className: 'text-blue h-3',
          style: { height: '12px', color: '#0092FF', fill: '#0092FF' },
        }),
      );
      logoDiv.innerHTML = logoHtml;
    } catch (error) {
      console.warn('Failed to render Logo component, using fallback:', error);
      logoDiv.innerHTML = `
          <div style="color: #0092FF; font-size: 12px; font-weight: bold; text-align: center;">LOGO</div>
        `;
    }

    const logoElement = logoDiv.querySelector('svg, div');
    if (logoElement instanceof HTMLElement) {
      logoElement.style.color = '#0092FF';
      logoElement.style.fill = '#0092FF';
    }

    mainContent.appendChild(logoDiv);
  }

  // Add to page
  document.body.appendChild(tempContainer);

  return tempContainer;
};

export const copyImage = async (
  container: HTMLDivElement,
  dominantColor: string,
) => {
  const tempContainer = createTempContainerWithLogo(container, dominantColor);
  if (!tempContainer) {
    toast.error('Failed to create temporary container');
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, 100));

  const options = {
    cacheBust: true,
    skipFonts: true,
    pixelRatio: 2,
    quality: 1,
    width: 360,
    height: undefined,
    useCORS: false,
    allowTaint: true,
    preferredFontFormat: 'woff2',
    style: {
      backgroundColor: '#111213',
      backgroundImage: dominantColor || '',
      fontFamily: 'Proxima Nova, sans-serif',
    },
  };

  const dataUrl = await toPng(tempContainer, options);

  // Convert data URL to blob
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  // Copy to clipboard
  await navigator.clipboard.write([
    new ClipboardItem({
      [blob.type]: blob,
    }),
  ]);

  toast.success('Image copied successfully');

  if (tempContainer && tempContainer.parentNode) {
    tempContainer.parentNode.removeChild(tempContainer);
  }
};

export const downloadImage = async (
  container: HTMLDivElement,
  dominantColor: string,
  fileName: string,
) => {
  const tempContainer = createTempContainerWithLogo(container, dominantColor);
  if (!tempContainer) {
    toast.error('Failed to create temporary container');
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, 100));
  const options = {
    cacheBust: true,
    skipFonts: true,
    pixelRatio: 2,
    quality: 1,
    width: 360,
    height: undefined,
    useCORS: false,
    allowTaint: true,
    preferredFontFormat: 'woff2',
    style: {
      backgroundColor: '#111213',
      backgroundImage: dominantColor || '',
      fontFamily: 'Proxima Nova, sans-serif',
    },
  };

  const dataUrl = await toPng(tempContainer, options);
  const link = document.createElement('a');
  link.download = `${fileName}.png`;
  link.href = dataUrl;
  link.click();
  toast.success('Image downloaded successfully');
};
