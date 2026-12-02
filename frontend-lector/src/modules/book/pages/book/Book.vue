<script setup lang="ts">
  import Overlay from '@/common/ui/components/Overlay.vue'
  import Tabs from '@/common/ui/components/Tabs.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import router from '@/router'
  import { onMounted, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import domain from '../../domain'
  import { BookDetails, BookDetailsDTO } from '../../models'
  import Comments from './sections/Comments.vue'
  import GeneralData from './sections/GeneralData.vue'
  import SpecificData from './sections/SpecificData.vue'

  const route = useRoute()
  const bookId = ref<number>()
  const bookIsAssigned = ref<boolean>(false)
  const bookDetail = ref<BookDetailsDTO>()
  const loading = ref<boolean>(false)
  const isAssignedRef = ref<string | null>(null)

  const getBookDetails = () => {
    loading.value = true
    domain
      .getBookDetails(bookId.value!, isAssignedRef.value! == 'true')
      .then((result) => {
        bookDetail.value = result.data
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loading.value = false
      })
  }

  const setBookId = () => {
    const id = +route.params['bookId']
    const isAssigned = route.query['isAssigned']

    if (isNaN(id)) {
      router.push({ name: 'Library' })
      return
    }
    bookId.value = id

    if (route.query['isAssigned']) {
      isAssignedRef.value = route.query['isAssigned'] as string
    }
  }

  onMounted(() => {
    setBookId()
    getBookDetails()
  })
</script>
<template>
  <div
    :class="loading ? 'h-0 opacity-0' : 'opacity-100'"
    class="mx-10 mt-16 mb-4 font-dm-sans transition-all duration-1000 ease-in-out lg:mx-40"
    translate="no"
  >
    <div :class="loading ? 'hidden' : ''">
      <!--General book details -->
      <GeneralData
        :book-detail="bookDetail!"
        @update-rate="bookDetail!.lastEdition.rating = $event"
        @update-favorite="bookDetail!.isFavorite! = $event"
      ></GeneralData>
      <!-- specific book details -->
      <SpecificData :book-details="bookDetail!"></SpecificData>
      <!-- Comments -->
      <Comments :book-details="bookDetail!"></Comments>
    </div>
  </div>
  <Overlay
    :loader="loading"
    title=" Cargando "
  />
</template>
