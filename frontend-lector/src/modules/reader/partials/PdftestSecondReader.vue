<template>
  <div class="flex h-screen items-center justify-center">
    <!-- <div
      class="pdf-container mx-auto flex w-full flex-col items-center overflow-y-auto shadow-lg"
    > -->
    <div class="pdf-container">
      <div
        id="pdf-render-container"
        class="w-full"
      ></div>
    </div>
  </div>

  <!-- Controles para zoom y página específica -->
  <div class="controls">
    <div>
      <input
        type="number"
        id="page-num"
        min="1"
        value="1"
      />
      de <span id="page-count">0</span>
      <button id="go-page">Ir</button>
    </div>
    <div class="flex space-x-2">
      <button
        id="zoom-in"
        class="rounded bg-gray-300 py-2 px-4 font-bold text-gray-800 hover:bg-gray-400"
      >
        +
      </button>
      <button
        id="zoom-out"
        class="rounded bg-gray-300 py-2 px-4 font-bold text-gray-800 hover:bg-gray-400"
      >
        -
      </button>
    </div>
  </div>
</template>
<style>
  .pdf-container {
    max-width: 100%;
    overflow-y: auto;
    background-color: #333333;
    margin-top: 2rem;
    padding-top: 30px;
  }
  canvas {
    display: block;
    margin: 0 auto 0 auto;
  }

  .controls {
    position: absolute;
    top: 0;
    left: 0;
    width: 100vw;
    background-color: #3b3b3b;
    color: whitesmoke;
    padding: 10px;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }

  .controls input {
    width: 50px;
    text-align: center;
    border: solid 1px white;
    border-radius: 4px;
    color: rgb(37, 31, 31);
  }

  .controls button {
    margin-left: 10px;
    background-color: #4a4a4a;
    padding: 2px 10px;
    border-radius: 5px;
    color: white;
  }
</style>

<script>
  import * as pdfjsLib from 'pdfjs-dist/build/pdf'
  import 'pdfjs-dist/build/pdf.worker.entry'
  import { Environment } from '@/common/services/environment'

  export default {
    name: 'PdftestSecondReader',
    props: {
      pdfUrl: {
        type: String,
        required: true,
      },
    },
    mounted() {
      const pathUrl =
        Environment.institutionBackendUrl +
        '/storage/getFile?url=' +
        this.pdfUrl
      const url = pathUrl
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

      let pdfDoc = null,
        pageIsRendering = false,
        pageNumIsPending = null,
        scale = 1, // Initial zoom scale
        pdfContainer = document.querySelector('#pdf-render-container'),
        canvasWidth = 800,
        canvasHeight = 1000

      // Render page
      const renderPage = (num, canvas, ctx) => {
        pageIsRendering = true

        pdfDoc
          .getPage(num)
          .then((page) => {
            const viewport = page.getViewport({ scale })
            canvas.width = canvasWidth
            canvas.height = canvasHeight

            const renderCtx = {
              canvasContext: ctx,
              viewport: page.getViewport({
                scale: canvasWidth / viewport.width,
              }),
            }

            return page.render(renderCtx).promise
          })
          .then(() => {
            pageIsRendering = false
            if (pageNumIsPending !== null) {
              renderPage(pageNumIsPending, canvas, ctx)
              pageNumIsPending = null
            }
          })
      }

      // Render all pages
      const renderAllPages = () => {
        pdfContainer.innerHTML = '' // Clear existing pages

        for (let i = 1; i <= pdfDoc.numPages; i++) {
          const canvas = document.createElement('canvas')
          canvas.classList.add('mb-4') // Add margin between pages
          pdfContainer.appendChild(canvas)

          const ctx = canvas.getContext('2d')
          renderPage(i, canvas, ctx)
        }
      }

      // Get Document
      pdfjsLib.getDocument(url).promise.then((pdfDoc_) => {
        pdfDoc = pdfDoc_
        document.querySelector('#page-count').textContent = pdfDoc.numPages

        renderAllPages() // Render all pages in the PDF
      })

      // Jump to a specific page
      document.querySelector('#go-page').addEventListener('click', () => {
        const pageNum = parseInt(document.querySelector('#page-num').value)
        if (pageNum >= 1 && pageNum <= pdfDoc.numPages) {
          const targetCanvas = pdfContainer.children[pageNum - 1] // Select the canvas for the page
          targetCanvas.scrollIntoView({ behavior: 'smooth' }) // Scroll to that page
        }
      })

      // Zoom in
      document.querySelector('#zoom-in').addEventListener('click', () => {
        canvasWidth *= 1.1
        canvasHeight *= 1.1
        renderAllPages()
      })

      // Zoom out
      document.querySelector('#zoom-out').addEventListener('click', () => {
        canvasWidth /= 1.1
        canvasHeight /= 1.1
        renderAllPages()
      })
    },
  }
</script>
