import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from './Link';

const meta = {
  title: 'Components/Link',
  component: Link,
  args: { href: '#standard-7-ee-4', children: 'NY-7.EE.4 questions' },
} satisfies Meta<typeof Link>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Internal: Story = {};
export const External: Story = {
  args: {
    href: 'https://www.nysedregents.org/ei/ei-math.html',
    children: '2024 Grade 7 test PDF',
    external: true,
  },
};
