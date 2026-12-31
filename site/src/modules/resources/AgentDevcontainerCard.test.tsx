import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { API } from "#/api/api";
import {
	MockTemplate,
	MockWorkspace,
	MockWorkspaceAgent,
	MockWorkspaceAgentDevcontainer,
} from "#/testHelpers/entities";
import { renderWithAuth } from "#/testHelpers/renderHelpers";
import { AgentDevcontainerCard } from "./AgentDevcontainerCard";

const renderCard = (inventoryPending: boolean) =>
	renderWithAuth(
		<AgentDevcontainerCard
			parentAgent={MockWorkspaceAgent}
			subAgents={[]}
			devcontainer={{
				...MockWorkspaceAgentDevcontainer,
				status: "stopped",
				container: undefined,
				agent: undefined,
				inventory_pending: inventoryPending,
			}}
			workspace={MockWorkspace}
			template={MockTemplate}
			wildcardHostname=""
		/>,
	);

describe("AgentDevcontainerCard provisional inventory", () => {
	it("does not recreate a configuration-only Dev Container", async () => {
		const recreate = vi.spyOn(API, "recreateDevContainer").mockResolvedValue({
			message: "accepted",
		});
		renderCard(true);
		await userEvent.click(
			await screen.findByRole("button", { name: /Preparing/ }),
		);
		expect(recreate).not.toHaveBeenCalled();
	});

	it("allows the native start action once runtime inventory is available", async () => {
		const recreate = vi.spyOn(API, "recreateDevContainer").mockResolvedValue({
			message: "accepted",
		});
		renderCard(false);
		await userEvent.click(await screen.findByRole("button", { name: "Start" }));
		await waitFor(() =>
			expect(recreate).toHaveBeenCalledWith({
				parentAgentId: MockWorkspaceAgent.id,
				devcontainerId: MockWorkspaceAgentDevcontainer.id,
			}),
		);
	});
});
