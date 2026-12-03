import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, within } from 'storybook/test';
import { Tag } from './Tag';

const meta = {
  title: 'Components/Tag',
  component: Tag,
  args: { children: 'Multiple choice' },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Notice: Story = { args: { tone: 'notice', children: 'Secondary' } };
export const NoticeFormerStandard: Story = { args: { tone: 'notice', children: 'Former standard' } };
export const Danger: Story = { args: { tone: 'danger', children: 'Link broken' } };

/** With a hint the tag is focusable and shows its explanation on hover and focus. */
export const WithHint: Story = {
  args: { children: 'Calculated', hint: 'Average points earned divided by points possible, calculated for this site.' },
  play: async ({ canvasElement }) => {
    const tag = within(canvasElement).getByRole('button', { name: 'Calculated' });
    await userEvent.tab();
    await expect(tag).toHaveFocus();
    await expect(await screen.findByText(/Average points earned/)).toBeInTheDocument();
  },
};
