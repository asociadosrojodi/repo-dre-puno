<script setup lang="ts">
import { onMounted, ref } from 'vue'
import repository from '../repository'
import { DomService } from '@/common/ui/services/dom'
import store from '@/common/store'

const loading = ref(true)

const getAppInfo = () => {
    repository.getAppName().then(async ({ data }) => {
        loading.value = false
        store.commit('setSettings', data)

        DomService.updateTabInfo({
            favicon: data.favicon,
            title: data.applicationName,
        })
    })
}

onMounted(() => {
    getAppInfo()
})
</script>

<template>
    <slot></slot>
</template>
