import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
    resolve: {
        alias: {
            app: path.resolve(__dirname, 'src/app'),
            '@fuse': path.resolve(__dirname, 'src/@fuse'),
            environments: path.resolve(__dirname, 'src/environments'),
        },
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['src/test-setup.ts'],
        include: [
            'src/app/core/api/**/*.spec.ts',
            'src/app/core/auth/**/*.spec.ts',
            'src/app/modules/admin/**/*.spec.ts',
            'src/app/modules/auth/**/*.spec.ts',
            'src/app/shared/**/*.spec.ts',
        ],
    },
});
