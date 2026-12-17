import { Plugin } from "@opencode/plugin/tui"
import { GoUsage } from "./plan.tsx"

export default Plugin.define({
  id: "kreyon.go-usage",
  setup(context) {
    return context.ui.slot({
      // MCP and Todo append to this shared slot. Render below the built-ins.
      after: "sidebar.content",
      render: () => (
        <box
          border
          borderStyle="rounded"
          borderColor={context.theme.text.action?.primary?.base ?? context.theme.text.base}
          backgroundColor={context.theme.background?.raised?.base}
          paddingLeft={1}
          paddingRight={1}
        >
          <GoUsage context={context} />
        </box>
      ),
    })
  },
})
