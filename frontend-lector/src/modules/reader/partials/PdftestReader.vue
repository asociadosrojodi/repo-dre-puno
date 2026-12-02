<template>
  <div class="g-gray-100 flex h-screen items-center justify-center">
    <div
      class="pdf-container mx-auto flex overflow-hidden rounded-lg bg-white shadow-lg"
    >
      <canvas
        id="pdf-render-1"
        class="readertest mx-1"
      ></canvas>
      <canvas
        id="pdf-render-2"
        class="readertest mx-1"
      ></canvas>
    </div>

    <div
      class="bottom-bar fixed bottom-0 flex w-full items-center justify-between rounded-md bg-white p-4 shadow-md"
    >
      <div class="flex space-x-2">
        <button
          id="prev-page"
          class="rounded bg-gray-300 py-2 px-4 font-bold text-gray-800 hover:bg-gray-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>

        <button
          id="next-page"
          class="rounded bg-gray-300 py-2 px-4 font-bold text-gray-800 hover:bg-gray-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </button>
      </div>

      <div
        class="d-flex flex w-full justify-center space-x-2"
        style="padding-left: 2rem; padding-right: 2rem"
      >
        <div
          class="progress-container mt-4 flex items-center justify-center"
        ></div>
        <input
          type="range"
          id="progress-bar"
          min="1"
          max="100"
          v-model="value"
          class="progress-range h-2 w-3/4 rounded bg-gray-300"
          @input="onInput"
        />
      </div>

      <div class="flex items-center space-x-2">
        <span class="font-semibold">Página</span>
        <input
          type="number"
          id="page-number"
          min="1"
          class="w-12 rounded border border-gray-300 px-2 py-1 text-center"
          placeholder="Page"
          style="width: 100px"
        />
        <span class="font-semibold">de</span>
        <span
          id="page-count"
          class="text-lg font-semibold"
        ></span>
      </div>
    </div>
  </div>
</template>
<style>
  body {
    margin: 0px;
    padding: 0px;
  }

  .arrow-left {
    font-size: 40px;
    position: absolute;
    left: 20px;
    top: 48%;
  }

  .arrow-right {
    font-size: 20px;
    position: absolute;
    right: 20px;
    top: 48%;
  }

  #page-info {
    position: absolute;
    bottom: 40px;
    left: 45%;
    background-color: black;
    padding: 10px 20px;
    color: white;
  }

  .pdf-container {
    height: 100vh;
    width: 100vw;
    display: flex;
    justify-content: center;
  }

  .pdf-container canvas {
    margin-top: 15px;
    height: calc(100vh - 80px);
    border: solid 3px lightgray;
    box-shadow: 0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22);
  }

  .bottom-bar {
    box-shadow: 0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22);
    height: 60px;
    width: 70%;
  }
</style>
<script>
  import { ref, onMounted } from 'vue'
  import * as pdfjsLib from 'pdfjs-dist/build/pdf'
  import 'pdfjs-dist/build/pdf.worker.entry'
  import { Environment } from '@/common/services/environment'
  export default {
    name: 'PdftestReader',
    props: {
      pdfUrl: {
        type: String,
        required: true,
      },
    },
    mounted() {
      pdfPath.value =
        Environment.institutionBackendUrl +
        '/storage/getFile?url=' +
        this.pdfUrl
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
      canvas1.value = document.querySelector('#pdf-render-1')
      canvas2.value = document.querySelector('#pdf-render-2')
      ctx1.value = canvas1.value.getContext('2d')
      ctx2.value = canvas2.value.getContext('2d')
      renderPage(pageNum.value, canvas1, ctx1)
      renderPage(pageNum.value + 1, canvas2, ctx2)
      document
        .getElementById('progress-bar')
        .addEventListener('input', (e) => {})
      document
        .getElementById('page-number')
        .addEventListener('change', goToPage)
      document.getElementById('prev-page').addEventListener('click', onPrevPage)
      document.getElementById('next-page').addEventListener('click', onNextPage)
      const progressBar = document.getElementById('progress-bar')
      progressBar.addEventListener('input', this.onInput)
      progressBar.style.setProperty('--progress', '1%')
    },
  }
</script>
