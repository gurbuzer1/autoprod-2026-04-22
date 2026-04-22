from typing import Any

SLIDING_WINDOW_SIZE = 50
SLIDING_WINDOW_OVERLAP = 10


def _sliding_window(lines: list[str]) -> list[dict[str, Any]]:
    chunks: list[dict[str, Any]] = []
    step = SLIDING_WINDOW_SIZE - SLIDING_WINDOW_OVERLAP
    total = len(lines)
    start = 0
    while start < total:
        end = min(start + SLIDING_WINDOW_SIZE, total)
        text = "\n".join(lines[start:end])
        if text.strip():
            chunks.append(
                {
                    "text": text,
                    "start_line": start + 1,
                    "end_line": end,
                    "chunk_type": "window",
                }
            )
        if end == total:
            break
        start += step
    return chunks


def _parse_with_treesitter(
    source: bytes, language_name: str
) -> list[dict[str, Any]]:
    try:
        from tree_sitter import Language, Parser

        if language_name == "python":
            import tree_sitter_python as tsp
            lang = Language(tsp.language())
            target_types = {"function_definition", "class_definition"}
        elif language_name in ("javascript",):
            import tree_sitter_javascript as tsj
            lang = Language(tsj.language())
            target_types = {
                "function_declaration",
                "class_declaration",
                "lexical_declaration",
                "expression_statement",
            }
        elif language_name in ("typescript",):
            import tree_sitter_typescript as tst
            lang = Language(tst.language_typescript())
            target_types = {
                "function_declaration",
                "class_declaration",
                "lexical_declaration",
                "expression_statement",
            }
        else:
            return []

        parser = Parser(lang)
        tree = parser.parse(source)
        lines = source.decode("utf-8", errors="replace").splitlines()
        chunks: list[dict[str, Any]] = []

        def walk(node: Any) -> None:
            if node.type in target_types:
                start_line = node.start_point[0]
                end_line = node.end_point[0]
                text = "\n".join(lines[start_line : end_line + 1])
                if text.strip():
                    chunks.append(
                        {
                            "text": text,
                            "start_line": start_line + 1,
                            "end_line": end_line + 1,
                            "chunk_type": node.type,
                        }
                    )
                # Don't recurse into matched nodes to avoid duplicates
                return
            for child in node.children:
                walk(child)

        walk(tree.root_node)
        return chunks

    except Exception:
        return []


def parse_file(abs_path: str, language: str) -> list[dict[str, Any]]:
    try:
        with open(abs_path, "rb") as f:
            source = f.read()
    except (OSError, PermissionError):
        return []

    if not source.strip():
        return []

    lines = source.decode("utf-8", errors="replace").splitlines()

    if language in ("python", "javascript", "typescript"):
        chunks = _parse_with_treesitter(source, language)
        if chunks:
            return chunks

    # Fallback: sliding window
    return _sliding_window(lines)
