<script lang="ts" setup>
import {
  useDarkMode,
  useToggleDarkMode
} from "@/composables/useToggleDarkMode";

const onClickRight = (event: TouchEvent | MouseEvent) => {
  useToggleDarkMode(event);
};
</script>

<template>
  <van-nav-bar fixed placeholder @click-right="onClickRight">
    <template #right>
      <svg-icon :name="useDarkMode() ? 'light' : 'dark'" class="text-[18px]" />
    </template>
  </van-nav-bar>
</template>

<style scoped></style>
