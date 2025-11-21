import * as React from 'react';
import type { Metadata } from 'next';
import { config } from '@/config';

export const metadata = { title: `Teacher Students | Admin Dashboard | ${config.site.name}` } satisfies Metadata;

export { default } from './teacher-students-client';