import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import Components from "unplugin-vue-components/vite";
import { VantResolver } from "unplugin-vue-components/resolvers";
import { createSvgIconsPlugin } from "vite-plugin-svg-icons";
import path from "path";
// import viteCompression from "vite-plugin-compression"; // 禁用 gzip 压缩
import { createHtmlPlugin } from "vite-plugin-html";

// 当前工作目录路径
const root: string = process.cwd();

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 环境变量
  const env = loadEnv(mode, root, "");
  return {
    base: env.VITE_PUBLIC_PATH || "/",
    plugins: [
      vue(),
      vueJsx(),
      // vant 组件自动按需引入
      Components({
        dts: "src/typings/components.d.ts",
        resolvers: [VantResolver({ importStyle: true })]
      }),
      // svg icon
      createSvgIconsPlugin({
        // 指定图标文件夹
        iconDirs: [path.resolve(root, "src/icons/svg")],
        // 指定 symbolId 格式
        symbolId: "icon-[dir]-[name]"
      }),
      // 生产环境 gzip 压缩资源（已禁用）
      // viteCompression(),
      // 注入模板数据
      createHtmlPlugin({
        inject: {
          data: {
            ENABLE_ERUDA: "false" // 禁用 eruda 调试工具
          }
        }
      })
    ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url))
      }
    },
    server: {
      host: true,
      // 仅在 proxy 中配置的代理前缀， mock-dev-server 才会拦截并 mock
      proxy: {
        "^/api": {
          target: "http://localhost:3111",
          changeOrigin: true
        }
      }
    },
    build: {
      // 输出到 backend/static 目录
      outDir: "backend/static",
      // 清空输出目录
      emptyOutDir: true,
      rollupOptions: {
        output: {
          // 完全禁用代码分割，打包成单个文件
          inlineDynamicImports: true,
          // 简化文件名结构
          entryFileNames: "js/app-[hash].js",
          chunkFileNames: "js/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash].[ext]"
        }
      },
      // 禁用 CSS 代码分割
      cssCodeSplit: false
    }
  };
});
