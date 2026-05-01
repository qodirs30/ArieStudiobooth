# 📸 ArieSTudiobooth

**ArieSTudiobooth** is a modern, highly interactive, and fully customizable web-based digital photobooth application built with Next.js, React, and HTML5 Canvas. It allows users to take photos, apply real-time camera filters, customize frames with draggable stickers and text, and export the final result in various formats (JPG, PDF, GIF, ZIP).

---

## ✨ Features

- **📸 Real-time Camera with Filters**: Built-in camera support with countdown timers, burst capture mode (Live Photo), and real-time visual CSS filters (Grayscale, Sepia, Invert, Brightness).
- **🖼️ Dynamic Layouts**: Multiple grid and strip layouts available. Includes a "Studio Mode" for custom user-uploaded backgrounds.
- **🎨 Advanced Canvas Editor**: 
  - **Draggable & Resizable Elements**: Upload PNG stickers and logos, or add custom text. Click and drag to move them around, and scale them precisely.
  - **Photo Shapes**: Choose between Sharp, Rounded, or Circle/Oval photo edges.
  - **Typography**: Multiple aesthetic Google Fonts available (Inter, Pacifico, Playfair Display, Caveat).
- **💾 Comprehensive Exports**:
  - **JPG**: Download the static final composite.
  - **PDF**: Print-ready format.
  - **GIF**: Combines the burst photos into a looping "Live Photo" animation inside your custom frame.
  - **ZIP**: Download the final composite alongside all raw photos in one archive.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & Framer Motion (Animations)
- **Image Manipulation**: HTML5 Canvas API
- **Utilities**: `file-saver`, `jszip`, `jspdf`, `gif.js`

---

## 🚀 Getting Started (Local Development)

Follow these steps to run the project locally on your machine:

1. **Clone the repository** (if applicable) or download the source code.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application running.

---

## 📖 User Workflow (How to Use)

### 1. Select a Layout
On the home page, click **"Start Photobooth"**. You will be presented with various layout options (e.g., 2x6 Strip, 4x6 Grid). 
- Choose a predefined layout, or select **"Studio Mode (Custom)"** if you want to upload your own background later.

### 2. Capture Photos
- **Camera Mode**: Select a timer (3s, 5s, 8s) and apply a real-time color filter at the bottom. Click the capture button. The camera will take a rapid "burst" of 5 frames (Live Photo).
- **Upload Mode**: Alternatively, upload existing photos from your device gallery.
- **Retake/Delete**: You can remove a specific captured photo by clicking the red "X" on its thumbnail.

### 3. Customize Your Photo (Editor)
Once all poses are filled, click **Finish** to enter the Canvas Editor:
- **Photo Shape**: Change the inner photo edges (Sharp, Rounded, Circle).
- **Background**: Change the solid background color, or if you chose *Studio Mode*, upload your own custom background PNG and zoom/scale it.
- **Stickers & Logos**: Upload PNG stickers/logos. Click them on the canvas to activate them, then drag them around or resize them using the controls in the sidebar.
- **Custom Text**: Add text, change its color, and select aesthetic fonts. The text is also fully draggable!

### 4. Export & Download
Click on the export buttons below the editor to get your result:
- **JPG**: Standard image format.
- **PDF**: Ready-to-print document.
- **GIF**: Generates a moving Live Photo using the burst frames captured by the camera.
- **ZIP**: Archives everything into a single downloadable file.

---

## 🌐 Deployment (Netlify / Vercel)

This application is fully compatible with modern static hosting platforms like Netlify or Vercel.

**To deploy to Netlify:**
1. Push your code to a GitHub repository.
2. Connect the repository to your Netlify dashboard.
3. Use the following build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
4. Deploy!

*(Note: The project contains an `eslint.config.mjs` that ignores the `public` directory to ensure third-party worker scripts do not fail the strict production build).*

---

Enjoy your ultimate digital photobooth experience! 📸✨
