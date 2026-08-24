const baseConfig = require("./.commitlintrc.json");

const emojiByType = {
	feat: "🚀",
	fix: "🐞",
	style: "🎨",
	refactor: "♻️",
	test: "🧪",
	perf: "⚡",
	docs: "📚",
	init: "🎉",
	build: "🏗️",
	chore: "🛠️",
	raw: "⚙️",
	revert: "🔙",
};

module.exports = {
	...baseConfig,
	parserPreset: {
		parserOpts: {
			headerPattern:
				/^(🚀|🐞|🎨|♻️|🧪|⚡|📚|🎉|🏗️|🛠️|⚙️|🔙) (feat|fix|style|refactor|test|perf|docs|init|build|chore|raw|revert)(?:\(([^)]+)\))?: (.+)$/,
			headerCorrespondence: ["emoji", "type", "scope", "subject"],
		},
	},
	plugins: [
		{
			rules: {
				"emoji-type-match": (parsed) => {
					if (!parsed?.emoji || !parsed?.type) {
						return [false, "header must include emoji and type"];
					}

					if (emojiByType[parsed.type] !== parsed.emoji) {
						return [
							false,
							`expected ${emojiByType[parsed.type]} ${parsed.type} in the header`,
						];
					}

					return [true];
				},
			},
		},
	],
	rules: {
		...baseConfig.rules,
		"emoji-type-match": [2, "always"],
		"type-enum": [2, "always", Object.keys(emojiByType)],
	},
};
