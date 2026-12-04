import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, screen } from 'storybook/test';
import { Cluster } from '../../layout/Cluster/Cluster';
import { Select } from './Select';

const years = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => ({
  value: String(y),
  label: String(y),
}));

const meta = {
  title: 'Components/Select',
  component: Select,
  args: { label: 'From year', options: years, defaultValue: '2013' },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };

/** Two selects make a year range, as on a standard page. */
export const YearRange: Story = {
  render: () => (
    <Cluster gap="md" align="end">
      <Select label="From year" options={years} defaultValue="2013" />
      <Select label="To year" options={years} defaultValue="2026" />
    </Cluster>
  ),
};

/** Opening the list and picking an option changes the shown value (Base UI owns the state). */
export const PicksAnOption: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'From year' });
    await expect(trigger).toHaveTextContent('2013');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: '2019' }));
    await expect(trigger).toHaveTextContent('2019');
  },
};
