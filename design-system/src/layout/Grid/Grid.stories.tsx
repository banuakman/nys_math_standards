import type { Meta, StoryObj } from '@storybook/react-vite';
import { DemoBox } from '../Demo';
import { Grid } from './Grid';

const boxes = Array.from({ length: 7 }, (_, i) => <DemoBox key={i}>{`Item ${i + 1}`}</DemoBox>);

const meta = {
  title: 'Layout/Grid',
  component: Grid,
  args: { children: boxes },
} satisfies Meta<typeof Grid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Quarter: Story = {};
export const Third: Story = { args: { minItemWidth: 'third' } };
export const Half: Story = { args: { minItemWidth: 'half' } };
