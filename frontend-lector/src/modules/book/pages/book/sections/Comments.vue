<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { BookDetailsDTO } from '@/modules/book/models'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import domain from '@/modules/book/domain'
  import { onMounted, ref, watch } from 'vue'
  import { CommentDTO } from '../../../models'
  import { toastError } from '@/common/ui/services/toast.service'
  import store from '@/common/store'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import SimpleAvatar from '@/common/ui/components/SimpleAvatar.vue'
  import { getStorageUrl } from '@/common/services/environment'

  const props = defineProps<{
    bookDetails?: BookDetailsDTO
  }>()

  const page = ref(0)
  const pageSize = ref(0)
  const total = ref(0)
  const comments = ref<CommentDTO[]>([])
  const loading = ref<boolean>(true)
  const loadingMore = ref<boolean>(true)
  const btnLoading = ref<boolean>(false)
  const btnLoading1 = ref<boolean>(false)
  const btnLoading2 = ref<boolean>(false)
  const userAvatar = ref(store.getters['getUser'].avatar)
  const userName = ref(store.getters['getUser'].name)

  const params = ref<{
    bookId: number
    page: number
    isAssigned?: string
  } | null>(null)

  const comment = FormBuilder.build2({
    fields: {
      comment: {
        controlType: 'textArea',
        required: false,
      },
    },
  })

  const loadMore = () => {
    page.value++
    getComments(false)
  }

  const getComments = (firstTime: boolean) => {
    loadingMore.value = true
    loading.value = firstTime
    domain
      .getComments(
        props.bookDetails?.id!,
        page.value,
        props.bookDetails?.isAssigned!
      )
      .then((result) => {
        comments.value = comments.value.concat(result.data.comments)
        comments.value.map((item) => {
          item.answers = comments.value.filter(
            (answer) => answer.replyId == item.id
          )
        })
        comments.value.sort((a, b) => {
          if (a.replyId === null && b.replyId !== null) {
            return -1
          } else if (a.replyId !== null && b.replyId === null) {
            return 1
          } else {
            return a.replyId! - b.replyId!
          }
        })
        page.value = result.data.page
        pageSize.value = result.data.pageSize
        total.value = result.data.total

        loading.value = false
        loadingMore.value = false
      })
  }
  const toggleShowAnswers = (item: CommentDTO) => {
    item.showAnswers = !item.showAnswers
  }
  const replyToComment = (commentAnswer: CommentDTO) => {
    const bookId = props.bookDetails?.id!
    const myComment = comment.fields.comment.value
    const isAssigned = props.bookDetails?.isAssigned!
    if (myComment.length != 0) {
      btnLoading1.value = true
      btnLoading2.value = true
      domain
        .saveComment({
          replyId: commentAnswer.id!,
          bookId: bookId,
          comment: myComment,
          isAssigned: isAssigned,
        })
        .then(() => {
          comment.clean()
          const savedComment = {
            id: null,
            student: store.getters['getUser'].name,
            comment: myComment,
            replyId: commentAnswer.id,
            ago: 'Reciente',
            avatar: store.getters['getUser'].avatar,
            showAnswers: false,
            answers: [],
          }
          comments.value.unshift(savedComment)
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          btnLoading1.value = false
          btnLoading2.value = false
          loadMore()
        })
    } else {
      toastError('El comentario no debe estar vacío.')
    }
  }
  const saveComment = () => {
    const bookId = props.bookDetails?.id!
    const myComment = comment.fields.comment.value
    const isAssigned = props.bookDetails?.isAssigned!
    if (myComment.length != 0) {
      btnLoading.value = true
      domain
        .saveComment({
          replyId: null!,
          bookId: bookId,
          comment: myComment,
          isAssigned: isAssigned,
        })
        .then(() => {
          comment.clean()
          const savedComment = {
            id: null,
            student: store.getters['getUser'].name,
            comment: myComment,
            replyId: null,
            ago: 'Reciente',
            avatar: store.getters['getUser'].avatar,
            showAnswers: false,
            answers: [],
          }
          comments.value.unshift(savedComment)
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          btnLoading.value = false
        })
    } else {
      toastError('El comentario no debe estar vacío.')
    }
  }

  watch(
    () => props.bookDetails?.isAssigned,
    (show) => {
      getComments(true)
    }
  )

  onMounted(() => {})
</script>
<template>
  <div class="mt-[4.75rem] w-full">
    <div class="mb-8 text-sm font-bold text-[#42526E]">Comentarios</div>
    <div class="mb-8 flex w-full flex-row">
      <div class="mr-5 h-[3.125rem] w-[3.125rem] rounded-full object-cover">
        <ImagePreview
          static
          v-if="userAvatar"
          shape-name="circle"
          class="h-10 w-10"
          :src="getStorageUrl(userAvatar)!"
        ></ImagePreview>
        <SimpleAvatar
          v-else
          class="h-10 w-10"
          :name="userName"
        ></SimpleAvatar>
      </div>
      <div class="flex w-full flex-col">
        <div class="mb-4 text-sm font-bold leading-4 text-[#42526E]">
          {{ userName }}
        </div>
        <div class="mb-4 flex-1">
          <ire-form :controller="comment"></ire-form>
        </div>
        <Button
          @click="saveComment()"
          :loading="btnLoading"
          class="ml-auto h-[3.125rem] w-[15rem] rounded-lg"
          >Comentar</Button
        >
      </div>
    </div>

    <div v-if="!loading">
      <div v-if="comments.length > 0">
        <div v-for="item in comments">
          <div
            class="flex flex-row"
            v-if="item.replyId == null"
          >
            <ImagePreview
              static
              v-if="userAvatar"
              shape-name="circle"
              class="h-10 w-10"
              :src="getStorageUrl(item.avatar)!"
            ></ImagePreview>
            <SimpleAvatar
              v-else
              class="h-10 w-10"
              :name="userName"
            ></SimpleAvatar>
            <div class="ml-4 w-full">
              <div class="flex flex-row">
                <div class="flex-1 text-sm font-bold leading-4 text-[#42526E]">
                  {{ item.student }}
                </div>
                <div class="flex flex-col">
                  <div class="text-sm text-[#6B778C]">{{ item.ago }}</div>
                </div>
              </div>
              <div class="text-base font-normal leading-6 text-[#6B778C]">
                {{ item.comment }}
              </div>
              <div
                class="my-4 pl-8 flex-1"
              >
                <div v-if="item.answers.length > 0">
                  <br />
                  <div v-for="answer in item.answers">
                    <div class="flex flex-row">
                      <ImagePreview
                        static
                        v-if="userAvatar"
                        shape-name="circle"
                        class="h-10 w-10"
                        :src="getStorageUrl(answer.avatar)!"
                      ></ImagePreview>
                      <SimpleAvatar
                        v-else
                        class="h-10 w-10"
                        :name="userName"
                      ></SimpleAvatar>
                      <div class="ml-4 w-full">
                        <div class="flex flex-row">
                          <div
                            class="flex-1 text-sm font-bold leading-4 text-[#42526E]"
                          >
                            {{ answer.student }}
                          </div>
                          <div class="flex flex-col">
                            <div class="text-sm text-[#6B778C]">
                              {{ answer.ago }}
                            </div>
                          </div>
                        </div>
                        <div
                          class="text-base font-normal leading-6 text-[#6B778C]"
                        >
                          {{ answer.comment }}
                        </div>
                        <div
                          class="my-4  pl-16 flex-1"
                          v-if="answer.showAnswers"
                        >
                          <div v-if="answer.answers.length > 0">
                            <br />
                            <div v-for="answerAnswers in answer.answers">
                              <div class="flex flex-row">
                                <ImagePreview
                                  static
                                  v-if="userAvatar"
                                  shape-name="circle"
                                  class="h-10 w-10"
                                  :src="getStorageUrl(answerAnswers.avatar)!"
                                ></ImagePreview>
                                <SimpleAvatar
                                  v-else
                                  class="h-10 w-10"
                                  :name="userName"
                                ></SimpleAvatar>
                                <div class="ml-4 w-full">
                                  <div class="flex flex-row">
                                    <div
                                      class="flex-1 text-sm font-bold leading-4 text-[#42526E]"
                                    >
                                      {{ answerAnswers.student }}
                                    </div>
                                    <div class="flex flex-col">
                                      <div class="text-sm text-[#6B778C]">
                                        {{ answerAnswers.ago }}
                                      </div>
                                    </div>
                                  </div>
                                  <div
                                    class="text-base font-normal leading-6 text-[#6B778C]"
                                  >
                                    {{ answerAnswers.comment }}
                                  </div>
                                </div>
                                <div
                                  class="my-10 border-t border-zinc-100"
                                ></div>
                              </div>
                            </div>
                          </div>
                          <ire-form :controller="comment"></ire-form>
                        </div>
                        <div
                          class="mt-2 flex justify-end"
                          v-if="answer.showAnswers"
                        >
                          <Button
                            class="ml-auto h-[2.5rem] w-auto text-sm rounded-lg"
                            :id="answer.id"
                            :loading="btnLoading1"
                            @click="replyToComment(answer)"
                          >
                            Responder
                          </Button>
                          <br /><br /><br />
                        </div>
                      </div>
                      <div class="my-10 border-t border-zinc-100"></div>
                    </div>
                  </div>
                </div>
                <ire-form :controller="comment"></ire-form>
              </div>
              <div
                class="mt-2 flex justify-end"
              >
                <Button
                  size="small"
                  :id="item.id"
                  :loading="btnLoading2"
                  class="ml-auto h-[2.5rem] w-auto text-sm rounded-lg"
                  @click="replyToComment(item)"
                >
                  Responder
                </Button>
                <br /><br /><br />
              </div>
            </div>
          </div>
          <div class="my-10 border-t border-zinc-100"></div>
        </div>
        <div
          @click="loadMore()"
          v-if="comments.length != total"
          class="mx-auto mt-10 w-fit cursor-pointer text-center text-sm font-bold leading-4 text-[#344563] hover:text-selected-color"
        >
          <div v-if="!loadingMore">
            Cargar más mensajes <i class="bi bi-arrow-clockwise text-lg"></i>
          </div>
          <div
            v-else
            class="text-selected-color"
          >
            <ListLoader
              :loading="loadingMore"
              :errorMessage="'Algo salio mal'"
              @try="loadMore()"
            ></ListLoader>
          </div>
        </div>
      </div>
      <div
        class="mb-10 text-center font-dm-sans text-sm text-[#42526E]"
        v-else
      >
        No hay comentarios registrados
      </div>
    </div>
    <div
      v-else
      class="text-selected-color"
    >
      <ListLoader
        :loading="loading"
        :errorMessage="'Algo salio mal'"
        @try="getComments(true)"
      ></ListLoader>
    </div>
  </div>
</template>
