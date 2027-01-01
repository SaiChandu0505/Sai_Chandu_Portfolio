from mcp.server.fastmcp import FastMCP
from knowledge import Result, tools, passages, Literal

mcp = FastMCP("Chandu Public Profile")


def register(name, section):
    def lookup() -> Result:
        """Read a single public portfolio category."""
        return Result(section=section, passages=passages(section))

    mcp.tool(name=name)(lookup)


for name, section in tools.items():
    if name != "get_project_details":
        register(name, section)


@mcp.tool()
def get_project_details(
    slug: Literal["authfy", "ecommerce-microservices", "ai-portfolio"],
) -> Result:
    """Read a public project by slug."""
    return Result(section="projects", passages=passages("projects", slug))


if __name__ == "__main__":
    mcp.run(transport="stdio")
