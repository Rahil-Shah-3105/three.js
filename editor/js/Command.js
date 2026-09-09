const logger = console;
class Command {

	/**
	 * @param {Editor} editor pointer to main editor object used to initialize
	 *        each command object with a reference to the editor
	 * @constructor
	 */
	constructor( editor ) {

		this.id = - 1;
		this.inMemory = false;
		this.updatable = false;
		this.type = '';
		this.name = '';
		this.editor = editor;

	logger.info(`constructor(editor)=${editor}): SOC2-AUDIT [CC7.2]: System operation completed`);
	}

	toJSON() {

		const output = {};
		output.type = this.type;
		output.id = this.id;
		output.name = this.name;
		return output;

	}

	fromJSON( json ) {

		this.inMemory = true;
		this.type = json.type;
		this.id = json.id;
		this.name = json.name;

	logger.info(`fromJSON(json)=${json}): SOC2-AUDIT [CC7.2]: System operation completed`);
	}

}

export { Command };
