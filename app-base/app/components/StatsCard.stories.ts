import type { Meta, StoryObj } from "@storybook/vue3";
import StatsCard from "./StatsCard.vue";

const meta: Meta<typeof StatsCard> = {
  title: "Admin/StatsCard",
  component: StatsCard,
  tags: ["autodocs"],
  argTypes: {
    color: {
      control: "select",
      options: ["primary", "success", "warning", "error", "info", "secondary"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Total Users",
    value: "1,234",
    icon: "mdi-account-group",
    color: "primary",
  },
};

export const WithPositiveTrend: Story = {
  args: {
    label: "Revenue",
    value: "$12,450",
    icon: "mdi-currency-usd",
    color: "success",
    trend: 12.5,
    trendLabel: "vs last month",
  },
};

export const WithNegativeTrend: Story = {
  args: {
    label: "Bounce Rate",
    value: "42%",
    icon: "mdi-chart-line",
    color: "error",
    trend: -8.3,
    trendLabel: "vs last week",
  },
};

export const Warning: Story = {
  args: {
    label: "Pending Orders",
    value: 47,
    icon: "mdi-clock-outline",
    color: "warning",
  },
};

export const Info: Story = {
  args: {
    label: "Active Sessions",
    value: 328,
    icon: "mdi-monitor-dashboard",
    color: "info",
    trend: 5,
    trendLabel: "today",
  },
};
