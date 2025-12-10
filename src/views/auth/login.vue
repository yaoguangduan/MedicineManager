<template>
  <div class="login-page">
    <div class="login-container">
      <h2 class="page-title">登录</h2>

      <van-form @submit="onSubmit">
        <van-cell-group inset>
          <van-field
            v-model="formData.email"
            :rules="[{ required: true, message: '请输入邮箱' }]"
            label="邮箱"
            name="email"
            placeholder="请输入邮箱"
            type="email"
          />
          <van-field
            v-model="formData.password"
            :rules="[{ required: true, message: '请输入密码' }]"
            label="密码"
            name="password"
            placeholder="请输入密码"
            type="password"
          />
        </van-cell-group>

        <div class="button-group">
          <van-button
            :loading="loading"
            block
            native-type="submit"
            round
            type="primary"
          >
            登录
          </van-button>
          <van-button
            :disabled="loading"
            block
            plain
            round
            type="primary"
            @click="goToRegister"
          >
            注册账号
          </van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/modules/user";

const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const formData = reactive({
  email: "",
  password: ""
});

const onSubmit = async () => {
  loading.value = true;
  try {
    const success = await userStore.login(formData.email, formData.password);
    if (success) {
      router.push({ name: "Record" });
    }
  } finally {
    loading.value = false;
  }
};

const goToRegister = () => {
  router.push({ name: "Register" });
};
</script>

<style lang="less" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 400px;
  background: white;
  border-radius: 20px;
  padding: 40px 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.page-title {
  text-align: center;
  font-size: 24px;
  font-weight: 500;
  color: #323233;
  margin: 0 0 32px 0;
}

.button-group {
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
