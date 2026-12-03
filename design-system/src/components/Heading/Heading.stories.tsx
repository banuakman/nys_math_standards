import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from './Heading';

const meta = {
  title: 'Components/Heading',
  component: Heading,
  args: { level: 1, children: 'NY-7.EE.4a' },
} satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Level1: Story = {};
export const Level2: Story = { args: { level: 2, children: 'Released questions' } };
export const Level3: Story = { args: { level: 3, children: 'No released questions on this standard yet' } };
