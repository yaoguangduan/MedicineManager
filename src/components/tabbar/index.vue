<template>
  <van-tabbar v-model="active" :placeholder="true" :route="true" fixed>
    <van-tabbar-item
      v-for="(item, index) in tabbarData"
      :key="index"
      :icon="item.icon"
      :to="item.to"
    >
      {{ item.title }}
    </van-tabbar-item>
  </van-tabbar>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue";

const active = ref(0);
const tabbarData = reactive([
  {
    icon: "wap-home-o",
    title: "录入",
    to: {
      name: "Record"
    }
  },
  {
    icon: "gem-o",
    title: "统计",
    to: {
      name: "Statistics"
    }
  },
  {
    icon: "user-o",
    title: "主页",
    to: {
      name: "Me"
    }
  }
]);
</script>
