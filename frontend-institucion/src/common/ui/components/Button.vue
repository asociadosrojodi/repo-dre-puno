<script setup lang="ts">
  defineProps({
    /// State
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    title: { type: String, default: undefined },

    /// Style
    clear: { type: Boolean, default: false }, // No padding flag
    outline: { type: Boolean, default: false },
    text: { type: Boolean, default: false },
    multiline: { type: Boolean, default: false },
  })
</script>

<template>
  <button
    class="btn tooltip shadow-none hover:bg-slate-300 disabled:text-slate-400"
    :class="
      [
        clear ? 'p-0' : '',
        text
          ? 'hover:bg-slate-300'
          : (outline
              ? 'border-slate-200 text-slate-600 hover:border-slate-300'
              : 'bg-indigo-500 text-white hover:text-black') +
            ' disabled:border-slate-200 disabled:bg-slate-100',
      ].join(' ')
    "
    :disabled="disabled || loading"
  >
    <div
      v-if="!loading"
      :class="{
        'overflow-hidden text-ellipsis whitespace-nowrap': !multiline,
      }"
    >
      <slot></slot>
    </div>

    <div
      v-if="loading"
      class="flex items-center justify-center space-x-2 px-4"
    >
      <svg
        class="h-4 w-4 shrink-0 animate-spin fill-current"
        viewBox="0 0 16 16"
      >
        <path
          d="M8 16a7.928 7.928 0 01-3.428-.77l.857-1.807A6.006 6.006 0 0014 8c0-3.309-2.691-6-6-6a6.006 6.006 0 00-5.422 8.572l-1.806.859A7.929 7.929 0 010 8c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z"
        />
      </svg>
      <span>Cargando</span>
    </div>

    <span
      v-if="title"
      class="tooltiptext"
      >{{ title }}</span
    >
  </button>
</template>

<style>
  /* Tooltip container */
  .tooltip {
    position: relative;
    display: inline-block;
    border-bottom: 1px dotted white; /* If you want dots under the hoverable text */
  }

  /* Tooltip text */
  .tooltip .tooltiptext {
    visibility: hidden;
    width: max-content;
    background-color: black;
    color: #fff;
    text-align: center;
    padding: 5px 5px;
    border-radius: 6px;

    /* Position the tooltip text - see examples below! */
    position: absolute;
    z-index: 1;

    bottom: calc(100% + 0.5rem);
    right: 50%;
    transform: translateX(50%);
  }

  /* Show the tooltip text when you mouse over the tooltip container */
  .tooltip:hover .tooltiptext {
    visibility: visible;
  }
</style>
