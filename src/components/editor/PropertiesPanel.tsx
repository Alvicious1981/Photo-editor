import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sliders, Wand2, Eraser, Crop as CropIcon, Check, X, Palette, User, Users, Image as ImageIcon, PlusSquare, MessageSquare, ChevronLeft, Sun, CloudRain, Sparkles, Scissors, Loader2, Scan, History, Ghost, Rocket, ToyBrick, Maximize, Cpu, Brush, Ghost as AlienIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface PropertiesPanelProps {
  activeTool: 'adjust' | 'ai' | 'crop';
  filter: { brightness: number; contrast: number; saturation: number };
  setFilter: (filter: { brightness: number; contrast: number; saturation: number }) => void;
  aspect: number | undefined;
  handleAspectChange: (aspect: number | undefined) => void;
  handleCropComplete: () => void;
  setActiveTool: (tool: 'adjust' | 'ai' | 'crop') => void;
  aiSubTool: 'menu' | 'style' | 'clothing_single' | 'clothing_all' | 'background' | 'add_element' | 'weather' | 'remove_element' | 'enhance' | 'custom' | 'detect_people' | 'time_travel' | 'zombie' | 'zero_gravity' | 'toy_world' | 'giant' | 'cyber_augment' | 'ghibli' | 'alien';
  setAiSubTool: (tool: 'menu' | 'style' | 'clothing_single' | 'clothing_all' | 'background' | 'add_element' | 'weather' | 'remove_element' | 'enhance' | 'custom' | 'detect_people' | 'time_travel' | 'zombie' | 'zero_gravity' | 'toy_world' | 'giant' | 'cyber_augment' | 'ghibli' | 'alien') => void;
  aiInputs: {
    style: string;
    era: string;
    toyStyle: string;
    personDesc: string;
    newClothing: string;
    newBackground: string;
    elementToAdd: string;
    weather: string;
    elementToRemove: string;
  };
  setAiInputs: (inputs: any) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  hasMask: boolean;
  clearMask: () => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  handleAiEdit: () => void;
  isProcessing: boolean;
  handleDetectPeople?: () => void;
  isDetecting?: boolean;
  confidenceThreshold?: number;
  setConfidenceThreshold?: (val: number) => void;
  onClose?: () => void;
}

export function PropertiesPanel({
  activeTool,
  filter,
  setFilter,
  aspect,
  handleAspectChange,
  handleCropComplete,
  setActiveTool,
  aiSubTool,
  setAiSubTool,
  aiInputs,
  setAiInputs,
  brushSize,
  setBrushSize,
  hasMask,
  clearMask,
  prompt,
  setPrompt,
  handleAiEdit,
  isProcessing,
  handleDetectPeople,
  isDetecting,
  confidenceThreshold,
  setConfidenceThreshold,
  onClose
}: PropertiesPanelProps) {
  return (
    <aside className="w-full md:w-80 h-full glass-panel border border-white/40 flex flex-col shrink-0 bg-white/40 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/10 overflow-hidden">
      <div className="p-4 border-b border-white/20 shrink-0 bg-white/20 flex items-center justify-between">
        <h3 className="font-bold text-slate-800 text-lg">
          {activeTool === 'adjust' && 'Adjustments'}
          {activeTool === 'crop' && 'Crop Image'}
          {activeTool === 'ai' && 'AI Magic'}
        </h3>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/50 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto custom-scrollbar space-y-6">
        <AnimatePresence mode="wait">
          {activeTool === 'adjust' && (
            <motion.div 
              key="adjust"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600 font-medium">Brightness</span>
                  <span className="text-slate-500 font-mono">{filter.brightness}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="200" 
                  value={filter.brightness} 
                  onChange={(e) => setFilter({...filter, brightness: Number(e.target.value)})}
                  className="w-full h-1.5 bg-white/50 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-indigo-500 transition-colors"
                />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600 font-medium">Contrast</span>
                  <span className="text-slate-500 font-mono">{filter.contrast}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="200" 
                  value={filter.contrast} 
                  onChange={(e) => setFilter({...filter, contrast: Number(e.target.value)})}
                  className="w-full h-1.5 bg-white/50 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-indigo-500 transition-colors"
                />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600 font-medium">Saturation</span>
                  <span className="text-slate-500 font-mono">{filter.saturation}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="200" 
                  value={filter.saturation} 
                  onChange={(e) => setFilter({...filter, saturation: Number(e.target.value)})}
                  className="w-full h-1.5 bg-white/50 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-indigo-500 transition-colors"
                />
              </div>
            </motion.div>
          )}

          {activeTool === 'crop' && (
            <motion.div 
              key="crop"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <p className="text-sm text-slate-500">
                Drag the handles on the image to select the crop area.
              </p>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400">Aspect Ratio</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Free', value: undefined },
                    { label: 'Square (1:1)', value: 1 },
                    { label: '16:9', value: 16/9 },
                    { label: '4:3', value: 4/3 },
                    { label: '9:16', value: 9/16 },
                    { label: '3:4', value: 3/4 },
                  ].map((ratio) => (
                    <motion.button
                      key={ratio.label}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAspectChange(ratio.value)}
                      className={cn(
                        "px-2 py-2 text-xs font-medium rounded-xl border transition-colors shadow-sm",
                        aspect === ratio.value 
                          ? "bg-primary text-white border-primary shadow-md shadow-primary/20" 
                          : "bg-white/40 text-slate-600 border-white/40 hover:bg-white/60 hover:text-primary"
                      )}
                    >
                      {ratio.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTool('adjust')}
                  className="flex-1 py-2.5 bg-white/50 hover:bg-white/80 border border-white/40 text-slate-600 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <X className="size-4" />
                  Cancel
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCropComplete}
                  className="flex-1 py-2.5 bg-gradient-to-r from-primary to-accent hover:from-indigo-600 hover:to-violet-600 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  <Check className="size-4" />
                  Apply
                </motion.button>
              </div>
            </motion.div>
          )}

          {activeTool === 'ai' && (
            <motion.div 
              key="ai"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {aiSubTool === 'menu' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'style', icon: Palette, label: 'Change Style' },
                      { id: 'clothing_single', icon: User, label: 'Change Outfit (One)' },
                      { id: 'clothing_all', icon: Users, label: 'Change Outfit (All)' },
                      { id: 'background', icon: ImageIcon, label: 'Change BG' },
                      { id: 'add_element', icon: PlusSquare, label: 'Add Element' },
                      { id: 'remove_element', icon: Scissors, label: 'Remove Element' },
                      { id: 'weather', icon: CloudRain, label: 'Change Weather' },
                      { id: 'enhance', icon: Sparkles, label: 'Auto Enhance' },
                      { id: 'detect_people', icon: Scan, label: 'Detect People', span: true },
                      { id: 'custom', icon: MessageSquare, label: 'Custom Prompt', span: true },
                    ].map((item) => (
                      <button 
                        key={item.id}
                        onClick={() => setAiSubTool(item.id as any)} 
                        className={cn(
                          "flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/40 border border-white/40 hover:border-primary/50 hover:bg-white/60 transition-all group shadow-sm hover:shadow-md",
                          item.span && "sm:col-span-2"
                        )}
                      >
                        <item.icon className="size-6 text-slate-400 group-hover:text-primary transition-colors" />
                        <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Crazy Effects 🚀</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'time_travel', icon: History, label: 'Time Travel' },
                        { id: 'zombie', icon: Ghost, label: 'Zombie Apoc.' },
                        { id: 'zero_gravity', icon: Rocket, label: 'Zero Gravity' },
                        { id: 'toy_world', icon: ToyBrick, label: 'Toy World' },
                        { id: 'giant', icon: Maximize, label: 'Giant Effect' },
                        { id: 'cyber_augment', icon: Cpu, label: 'Cyber Augment' },
                        { id: 'ghibli', icon: Brush, label: 'Ghibli Style' },
                        { id: 'alien', icon: AlienIcon, label: 'Alien Invasion' },
                      ].map((item) => (
                        <button 
                          key={item.id}
                          onClick={() => setAiSubTool(item.id as any)} 
                          className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-gradient-to-br from-white/40 to-white/10 border border-white/40 hover:border-accent/50 hover:from-accent/5 hover:to-accent/10 transition-all group shadow-sm hover:shadow-md"
                        >
                          <item.icon className="size-6 text-slate-400 group-hover:text-accent transition-colors" />
                          <span className="text-[10px] font-bold text-slate-600 group-hover:text-slate-900 text-center leading-tight">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-white/30 border border-white/40 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <button onClick={() => setAiSubTool('menu')} className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/50 text-slate-400 hover:text-slate-700 transition-colors">
                      <ChevronLeft className="size-5" />
                    </button>
                    <span className="text-sm font-bold text-slate-800">
                      {aiSubTool === 'style' && 'Change Visual Style'}
                      {aiSubTool === 'clothing_single' && 'Change Outfit (Specific Person)'}
                      {aiSubTool === 'clothing_all' && 'Change Outfit (Everyone)'}
                      {aiSubTool === 'background' && 'Change Background'}
                      {aiSubTool === 'add_element' && 'Add Element'}
                      {aiSubTool === 'remove_element' && 'Remove Element'}
                      {aiSubTool === 'weather' && 'Change Weather'}
                      {aiSubTool === 'enhance' && 'Auto Enhance'}
                      {aiSubTool === 'custom' && 'Custom Prompt'}
                      {aiSubTool === 'time_travel' && 'Time Travel'}
                      {aiSubTool === 'zombie' && 'Zombie Apocalypse'}
                      {aiSubTool === 'zero_gravity' && 'Zero Gravity'}
                      {aiSubTool === 'toy_world' && 'Toy World'}
                      {aiSubTool === 'giant' && 'Giant Effect'}
                      {aiSubTool === 'cyber_augment' && 'Cyber Augments'}
                      {aiSubTool === 'ghibli' && 'Ghibli Style'}
                      {aiSubTool === 'alien' && 'Alien Invasion'}
                    </span>
                  </div>

                  <div className="mb-6 p-4 bg-primary/5 border border-primary/10 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">Mask Area (Optional)</span>
                      {hasMask && (
                        <button onClick={clearMask} className="text-xs text-slate-500 hover:text-red-500 transition-colors font-medium">
                          Clear Mask
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                      Draw on the image to tell the AI exactly where to apply the changes.
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 font-medium">Brush Size</span>
                      <input 
                        type="range" 
                        min="10" 
                        max="100" 
                        value={brushSize} 
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="flex-1 h-1.5 bg-white/50 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                    </div>
                  </div>

                  {aiSubTool === 'style' && (
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-slate-500">Select Style</label>
                      <select 
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        value={aiInputs.style}
                        onChange={(e) => setAiInputs({...aiInputs, style: e.target.value})}
                      >
                        <option value="Cyberpunk">Cyberpunk</option>
                        <option value="Watercolor">Watercolor</option>
                        <option value="Oil Painting">Oil Painting</option>
                        <option value="Pencil Sketch">Pencil Sketch</option>
                        <option value="Anime">Anime</option>
                        <option value="Photorealistic">Photorealistic</option>
                        <option value="Vaporwave">Vaporwave</option>
                        <option value="Pop Art">Pop Art</option>
                      </select>
                    </div>
                  )}

                  {aiSubTool === 'clothing_single' && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1.5 block">Describe the person</label>
                        <input 
                          type="text"
                          className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                          placeholder="e.g., man in red shirt, woman on the left"
                          value={aiInputs.personDesc}
                          onChange={(e) => setAiInputs({...aiInputs, personDesc: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1.5 block">New clothing</label>
                        <input 
                          type="text"
                          className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                          placeholder="e.g., black tuxedo, floral summer dress, astronaut suit"
                          value={aiInputs.newClothing}
                          onChange={(e) => setAiInputs({...aiInputs, newClothing: e.target.value})}
                        />
                        <div className="flex flex-wrap gap-2 mt-2">
                          {['Swimwear', 'Beachwear', 'Elegant Dress', 'Business Suit', 'Casual (Jeans & T-shirt)', 'Sportswear', 'Winter Coat', 'Cyberpunk Armor'].map((preset) => (
                            <button
                              key={preset}
                              onClick={() => setAiInputs({...aiInputs, newClothing: preset})}
                              className="px-2.5 py-1.5 text-xs rounded-lg bg-white/40 border border-white/40 hover:border-primary/50 hover:bg-white/60 hover:text-primary text-slate-600 transition-colors shadow-sm"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {aiSubTool === 'clothing_all' && (
                    <div className="space-y-4">
                      <label className="text-xs font-medium text-slate-500 mb-1.5 block">New clothing for everyone</label>
                      <input 
                        type="text"
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        placeholder="e.g., spacesuits, formal wear, 1920s outfits"
                        value={aiInputs.newClothing}
                        onChange={(e) => setAiInputs({...aiInputs, newClothing: e.target.value})}
                      />
                      <div className="flex flex-wrap gap-2 mt-2">
                        {['Swimwear', 'Beachwear', 'Elegant Dress', 'Business Suit', 'Casual (Jeans & T-shirt)', 'Sportswear', 'Winter Coat', 'Cyberpunk Armor'].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setAiInputs({...aiInputs, newClothing: preset})}
                            className="px-2.5 py-1.5 text-xs rounded-lg bg-white/40 border border-white/40 hover:border-primary/50 hover:bg-white/60 hover:text-primary text-slate-600 transition-colors shadow-sm"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiSubTool === 'background' && (
                    <div className="space-y-4">
                      <label className="text-xs font-medium text-slate-500 mb-1.5 block">New background</label>
                      <input 
                        type="text"
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        placeholder="e.g., on Mars, in a cyberpunk city, enchanted forest"
                        value={aiInputs.newBackground}
                        onChange={(e) => setAiInputs({...aiInputs, newBackground: e.target.value})}
                      />
                      <div className="flex flex-wrap gap-2 mt-2">
                        {['Beach at sunset', 'Cyberpunk city', 'Snowy mountains', 'Luxury office', 'Space station', 'Enchanted forest', 'Minimalist studio'].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setAiInputs({...aiInputs, newBackground: preset})}
                            className="px-2.5 py-1.5 text-xs rounded-lg bg-white/40 border border-white/40 hover:border-primary/50 hover:bg-white/60 hover:text-primary text-slate-600 transition-colors shadow-sm"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiSubTool === 'add_element' && (
                    <div className="space-y-4">
                      <label className="text-xs font-medium text-slate-500 mb-1.5 block">Element to add</label>
                      <input 
                        type="text"
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        placeholder="e.g., a flying car in the sky, a cute cat on the shoulder"
                        value={aiInputs.elementToAdd}
                        onChange={(e) => setAiInputs({...aiInputs, elementToAdd: e.target.value})}
                      />
                      <div className="flex flex-wrap gap-2 mt-2">
                        {['Sunglasses', 'Hat', 'Jewelry', 'Tattoo', 'Cat', 'Dog', 'Flying car'].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setAiInputs({...aiInputs, elementToAdd: preset})}
                            className="px-2.5 py-1.5 text-xs rounded-lg bg-white/40 border border-white/40 hover:border-primary/50 hover:bg-white/60 hover:text-primary text-slate-600 transition-colors shadow-sm"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiSubTool === 'remove_element' && (
                    <div className="space-y-4">
                      <label className="text-xs font-medium text-slate-500 mb-1.5 block">Element to remove</label>
                      <input 
                        type="text"
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        placeholder="e.g., the person in the background, the trash can, power lines"
                        value={aiInputs.elementToRemove}
                        onChange={(e) => setAiInputs({...aiInputs, elementToRemove: e.target.value})}
                      />
                    </div>
                  )}

                  {aiSubTool === 'weather' && (
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-slate-500">Select Weather/Lighting</label>
                      <select 
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        value={aiInputs.weather}
                        onChange={(e) => setAiInputs({...aiInputs, weather: e.target.value})}
                      >
                        <option value="Sunny">Sunny / Bright</option>
                        <option value="Rainy">Rainy / Wet</option>
                        <option value="Snowy">Snowy / Winter</option>
                        <option value="Sunset">Golden Hour / Sunset</option>
                        <option value="Nighttime">Nighttime / Dark</option>
                        <option value="Foggy">Foggy / Mysterious</option>
                        <option value="Overcast">Overcast / Cloudy</option>
                      </select>
                    </div>
                  )}

                  {aiSubTool === 'enhance' && (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-600 leading-relaxed bg-white/30 p-3 rounded-xl border border-white/40">
                        This tool will automatically enhance the quality, sharpness, and lighting of your image to make it look professional.
                      </p>
                    </div>
                  )}

                  {aiSubTool === 'custom' && (
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-slate-500 mb-1.5 block">Custom Prompt</label>
                      <textarea 
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700 resize-none h-24"
                        placeholder="e.g., Make the sky purple and add a giant moon, or turn the floor into water..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                      />
                    </div>
                  )}

                  {aiSubTool === 'detect_people' && (
                    <div className="space-y-4">
                      <p className="text-sm text-slate-600 leading-relaxed bg-white/30 p-3 rounded-xl border border-white/40">
                        Automatically detect people in the image. Once detected, tap on a person to select them and apply specific edits.
                      </p>
                      
                      <div className="space-y-3 p-3 bg-white/20 rounded-xl border border-white/30">
                        <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <span>Confidence Threshold</span>
                          <span className="text-primary">{Math.round((confidenceThreshold || 0.5) * 100)}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="0.1" 
                          max="0.9" 
                          step="0.05"
                          value={confidenceThreshold} 
                          onChange={(e) => setConfidenceThreshold?.(Number(e.target.value))}
                          className="w-full h-1.5 bg-white/50 rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <p className="text-[10px] text-slate-400 leading-tight">
                          Higher values reduce false positives but might miss some people.
                        </p>
                      </div>
                    </div>
                  )}

                  {aiSubTool === 'time_travel' && (
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-slate-500">Select Era</label>
                      <select 
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        value={aiInputs.era}
                        onChange={(e) => setAiInputs({...aiInputs, era: e.target.value})}
                      >
                        <option value="the 1920s (Roaring Twenties)">1920s (Jazz Age)</option>
                        <option value="the 1950s (Rock n Roll)">1950s (Retro)</option>
                        <option value="the 1980s (Neon & Synthwave)">1980s (Neon)</option>
                        <option value="Medieval Times (Knights & Castles)">Medieval</option>
                        <option value="Ancient Egypt (Pharaohs & Pyramids)">Ancient Egypt</option>
                        <option value="the Year 3000 (Cyberpunk Future)">Year 3000</option>
                      </select>
                    </div>
                  )}

                  {aiSubTool === 'toy_world' && (
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-slate-500">Select Toy Style</label>
                      <select 
                        className="w-full glass-input rounded-xl p-3 text-sm text-slate-700"
                        value={aiInputs.toyStyle}
                        onChange={(e) => setAiInputs({...aiInputs, toyStyle: e.target.value})}
                      >
                        <option value="LEGO">LEGO Pieces</option>
                        <option value="Clay">Clay / Plastiline</option>
                        <option value="Action Figure">Action Figures</option>
                      </select>
                    </div>
                  )}

                  {aiSubTool === 'zombie' && (
                    <p className="text-sm text-slate-600 leading-relaxed bg-red-50/50 p-3 rounded-xl border border-red-100">
                      Warning: This will transform everyone into zombies and the world into a post-apocalyptic wasteland.
                    </p>
                  )}

                  {aiSubTool === 'zero_gravity' && (
                    <p className="text-sm text-slate-600 leading-relaxed bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                      Everything will start floating! Objects and people will be rearranged as if in space.
                    </p>
                  )}

                  {aiSubTool === 'giant' && (
                    <p className="text-sm text-slate-600 leading-relaxed bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                      Select a person with the mask tool first, then apply this to make them a giant Kaiju!
                    </p>
                  )}

                  {aiSubTool === 'cyber_augment' && (
                    <p className="text-sm text-slate-600 leading-relaxed bg-purple-50/50 p-3 rounded-xl border border-purple-100">
                      Adding high-tech implants, glowing circuits, and mechanical parts to everyone.
                    </p>
                  )}

                  {aiSubTool === 'ghibli' && (
                    <p className="text-sm text-slate-600 leading-relaxed bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                      Transforming your photo into a hand-painted masterpiece from Studio Ghibli.
                    </p>
                  )}

                  {aiSubTool === 'alien' && (
                    <p className="text-sm text-slate-600 leading-relaxed bg-zinc-50/50 p-3 rounded-xl border border-zinc-100">
                      UFOs in the sky and aliens in the background. The invasion has begun!
                    </p>
                  )}

                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={aiSubTool === 'detect_people' ? handleDetectPeople : handleAiEdit}
                    disabled={isProcessing || isDetecting || (aiSubTool === 'custom' && !prompt) || (aiSubTool === 'clothing_single' && (!aiInputs.personDesc || !aiInputs.newClothing)) || (aiSubTool === 'clothing_all' && !aiInputs.newClothing) || (aiSubTool === 'background' && !aiInputs.newBackground) || (aiSubTool === 'add_element' && !aiInputs.elementToAdd) || (aiSubTool === 'remove_element' && !aiInputs.elementToRemove)}
                    className="mt-6 w-full py-3 bg-gradient-to-r from-primary to-accent hover:from-indigo-600 hover:to-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                  >
                    {isProcessing || (aiSubTool === 'detect_people' && isDetecting) ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        {aiSubTool === 'detect_people' ? 'Detecting...' : 'Processing...'}
                      </>
                    ) : (
                      <>
                        {aiSubTool === 'detect_people' ? <Scan className="size-4" /> : <Wand2 className="size-4" />}
                        {aiSubTool === 'detect_people' ? 'Re-run Detection' : 'Generate'}
                      </>
                    )}
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}
