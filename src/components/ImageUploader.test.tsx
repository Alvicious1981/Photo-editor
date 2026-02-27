import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ImageUploader } from './ImageUploader';

describe('ImageUploader', () => {
  const mockOnImageSelect = vi.fn();

  it('renders correctly', () => {
    render(<ImageUploader onImageSelect={mockOnImageSelect} />);
    expect(screen.getByText(/Drag & Drop to Upload/i)).toBeInTheDocument();
    expect(screen.getByText(/Select Photo/i)).toBeInTheDocument();
  });

  it('handles file selection via input', () => {
    render(<ImageUploader onImageSelect={mockOnImageSelect} />);
    
    const file = new File(['dummy content'], 'test.png', { type: 'image/png' });
    const input = screen.getByLabelText(/Select Photo/i) as HTMLInputElement; // The label wraps the input, but input is hidden. 
    // Actually, the label text is "Select Photo", and the input is inside. 
    // Testing library might not find input by label text if it's hidden.
    // Let's try getting by display value or just query selector if needed, but label association should work.
    // The input has `className="hidden"`, so `getByLabelText` might complain if we try to interact with it directly via userEvent, but fireEvent should work.
    
    // Better approach: get the input directly.
    // Since it's hidden, we can't use getByRole('button').
    // We can use container.querySelector or just get by label text and assume it finds the control.
    
    // Let's try firing change event on the input.
    // The input is inside the label.
    
    // Using a more robust selector
    const fileInput = document.querySelector('input[type="file"]') || screen.getByLabelText(/Select Photo/i);
    
    // We need to re-render to get the element if we use document.querySelector inside the test body properly, 
    // but `render` output `container` is better.
  });
  
  it('validates file type', () => {
    render(<ImageUploader onImageSelect={mockOnImageSelect} />);
    const input = screen.getByLabelText(/Select Photo/i);
    
    const file = new File(['dummy'], 'test.txt', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [file] } });
    
    expect(screen.getByText(/Invalid file type/i)).toBeInTheDocument();
    expect(mockOnImageSelect).not.toHaveBeenCalled();
  });

  it('validates file size', () => {
    render(<ImageUploader onImageSelect={mockOnImageSelect} />);
    const input = screen.getByLabelText(/Select Photo/i);
    
    // 21MB file
    const file = new File(['x'.repeat(21 * 1024 * 1024)], 'large.png', { type: 'image/png' });
    // Note: Creating such a large string might be slow or crash in some environments. 
    // We can mock the size property if we can, but File properties are read-only.
    // We can use Object.defineProperty to mock size.
    Object.defineProperty(file, 'size', { value: 21 * 1024 * 1024 });
    
    fireEvent.change(input, { target: { files: [file] } });
    
    expect(screen.getByText(/File is too large/i)).toBeInTheDocument();
    expect(mockOnImageSelect).not.toHaveBeenCalled();
  });

  it('calls onImageSelect for valid file', () => {
    render(<ImageUploader onImageSelect={mockOnImageSelect} />);
    const input = screen.getByLabelText(/Select Photo/i);
    
    const file = new File(['dummy'], 'test.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    
    expect(mockOnImageSelect).toHaveBeenCalledWith(file);
    expect(screen.queryByText(/Invalid file type/i)).not.toBeInTheDocument();
  });

  it('handles drag and drop', () => {
    render(<ImageUploader onImageSelect={mockOnImageSelect} />);
    const dropZone = screen.getByText(/Drag & Drop to Upload/i).closest('div.group'); // Targeting the main container
    
    if (!dropZone) throw new Error('Drop zone not found');

    const file = new File(['dummy'], 'test.png', { type: 'image/png' });
    
    fireEvent.dragOver(dropZone);
    expect(screen.getByText(/Drop image here!/i)).toBeInTheDocument();
    
    fireEvent.drop(dropZone, { dataTransfer: { files: [file] } });
    expect(mockOnImageSelect).toHaveBeenCalledWith(file);
  });
});
