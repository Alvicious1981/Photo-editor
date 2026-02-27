import { type ExportOptions } from '../components/ExportModal';

export function downloadCanvas(canvas: HTMLCanvasElement, options: ExportOptions) {
    let exportCanvas = canvas;
    
    // If scale is not 1, create a temporary canvas to scale the image
    if (options.scale !== 1) {
      exportCanvas = document.createElement('canvas');
      exportCanvas.width = canvas.width * options.scale;
      exportCanvas.height = canvas.height * options.scale;
      const ctx = exportCanvas.getContext('2d');
      if (ctx) {
        ctx.scale(options.scale, options.scale);
        ctx.drawImage(canvas, 0, 0);
      }
    }

    const link = document.createElement('a');
    const ext = options.format.split('/')[1].replace('jpeg', 'jpg');
    link.download = `${options.filename}.${ext}`;
    link.href = exportCanvas.toDataURL(options.format, options.quality / 100);
    link.click();
}
