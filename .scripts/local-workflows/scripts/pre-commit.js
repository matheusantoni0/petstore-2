#!/usr/bin/env node
const { Listr } = require("listr2");
const { execa } = require("execa");

const tasks = new Listr(
	[
		{
			title: "🦄 Verifying lint in staged files",
			task: async (_ctx, task) => {
				try {
					await execa("npx", ["lint-staged"], {
						stdio: "pipe",
					});

					task.title = "🦄 Staged files are compliant with linting rules";
				} catch (err) {
					const message = (
						err.stdout ||
						err.stderr ||
						err.message ||
						""
					).trim();
					throw new Error(message || "lint-staged failed");
				}
			},
		},
		{
			title: "💀 Checking death codes",
			task: async (_ctx, task) => {
				await execa("npx", ["knip"], { stdio: "inherit" });

				task.title = "💀 No dead codes found.";
			},
		},
	],
	{
		concurrent: false,
		rendererOptions: { showOutput: true },
	},
);

// print a blank line before running tasks to separate hook output
console.log("");

tasks
	.run()
	.then(() => {
		// blank line after death codes check to separate output
		console.log("");
	})
	.catch((err) => {
		// print only the error message
		console.error(err.message || err);
		process.exit(1);
	});
