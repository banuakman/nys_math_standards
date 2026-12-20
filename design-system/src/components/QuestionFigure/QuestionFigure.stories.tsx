import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Checkbox } from '../Checkbox';
import { QuestionFigure } from './QuestionFigure';

// A stand-in picture: real question images are private until the NYSED terms check.
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="160" viewBox="0 0 480 160">' +
  '<rect x="1" y="1" width="478" height="158" fill="none" stroke="currentColor"/>' +
  '<text x="24" y="48" font-family="serif" font-size="20">Which expression is equivalent to 3(x + 4)?</text>' +
  '<text x="24" y="88" font-family="serif" font-size="18">A 3x + 4    B 3x + 12    C x + 12    D 7x</text>' +
  '</svg>';
const sample = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const meta = {
  title: 'Components/QuestionFigure',
  component: QuestionFigure,
  args: {
    src: sample,
    alt: 'Grade 7, 2019, question 14',
    width: 480,
    height: 160,
    caption: '2019, question 14 · Multiple choice · 1 point',
  },
} satisfies Meta<typeof QuestionFigure>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCheckbox: Story = {
  args: { action: <Checkbox label="Add 2019 question 14 to the study sheet" /> },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('figure')).toBeInTheDocument();
    await expect(c.getByRole('img', { name: 'Grade 7, 2019, question 14' })).toBeInTheDocument();
    await expect(c.getByRole('checkbox', { name: 'Add 2019 question 14 to the study sheet' })).toBeInTheDocument();
  },
};

export const WithFootnote: Story = {
  args: { footnote: 'NYSED, 2019 Grade 7 Mathematics Test, released question 14.' },
};
