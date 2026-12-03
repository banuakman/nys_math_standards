import type { Meta, StoryObj } from '@storybook/react-vite';
import { DemoBox } from '../Demo';
import { Columns } from './Columns';

const boxes = (n: number) => Array.from({ length: n }, (_, i) => <DemoBox key={i}>{`Column ${i + 1}`}</DemoBox>);

const meta = {
  title: 'Layout/Columns',
  component: Columns,
  args: { children: boxes(2) },
} satisfies Meta<typeof Columns>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Two: Story = {};
export const Three: Story = { args: { count: 3, children: boxes(3) } };
export const Four: Story = { args: { count: 4, children: boxes(4) } };
