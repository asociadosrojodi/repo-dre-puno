<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import SimpleAvatar from '@/common/ui/components/SimpleAvatar.vue'
  import { UserListDtoUser } from '../../models'
  import FormSwitch from '../../components/FormSwitch.vue'

  const props = defineProps<{
    user: UserListDtoUser
    showOptions: boolean
  }>()

  const emit = defineEmits<{
    (e: 'dropdownChange', show: boolean): void
    (e: 'manageUser'): void

    (e: 'edit'): void
    (e: 'changePassword'): void
    (e: 'delete'): void
    (e: 'changeStatus'): void
  }>()
</script>

<template>
  <div
    class="mx-auto flex w-full flex-row items-center justify-between border-b-2 p-3"
  >
    <SimpleAvatar
      class="w-20"
      :name="user.name"
    ></SimpleAvatar>

    <div class="ml-4 flex flex-1 flex-col">
      <div class="inline-flex items-center gap-2 leading-none">
        <div class="text-2xl font-light">{{ user.name }}</div>
        <div
          v-if="!user.isActive"
          class="cursor-default text-sm font-medium text-red-500"
        >
          inactivo
        </div>
      </div>
      <div class="text-sm text-slate-600">{{ user.email }}</div>
      <div class="text-sm">{{ user.mainRole }}</div>
    </div>

    <div class="flex flex-row items-center justify-center space-x-2 p-2">
      <Button
        class="rounded-full hover:bg-slate-300"
        title="Editar"
        @click="emit('edit')"
      >
        <i class="bi bi-pencil-square"></i>
      </Button>
      <Button
        class="rounded-full hover:bg-slate-300"
        title="Cambiar contraseña"
        @click="emit('changePassword')"
      >
        <i class="bi bi-key-fill"></i>
      </Button>
      <Button
        class="rounded-full hover:bg-slate-300"
        title="Eliminar"
        @click="emit('delete')"
      >
        <i class="bi bi-trash"></i>
      </Button>
      <FormSwitch
        :value="user.isActive"
        :switchId="user.id!.toString()"
        @toggle="emit('changeStatus')"
      ></FormSwitch>
    </div>
  </div>
</template>
