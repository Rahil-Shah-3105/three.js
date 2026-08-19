const logger = console;
class Command {

	/**
	 * @param {Editor} editor pointer to main editor object used to initialize
	 *        each command object with a reference to the editor
	 * @constructor
	 */
	constructor( editor ) {
	logger.debug(`>>> Entering constructor(editor=${editor})`);

		this.id = - 1;
		this.inMemory = false;
		this.updatable = false;
		logger.debug(`constructor(editor=${editor}): this.id → ${this.id}`);
		this.type = '';
		this.name = '';
		this.editor = editor;

	logger.debug(`constructor(editor=${editor}): editor → ${editor}`);
	logger.debug(`constructor(editor=${editor}): this.inMemory → ${this.inMemory}`);
	logger.debug(`<<< Exiting constructor(editor=${editor})`);
	}

	toJSON() {
	logger.debug('>>> Entering toJSON()');

		const output = {};
		output.type = this.type;
		output.id = this.id;
		output.name = this.name;
		logger.debug('<<< Exiting toJSON()');
		return output;

	}

	fromJSON( json ) {
	logger.debug(`>>> Entering fromJSON(json=${json})`);

		this.inMemory = true;
		this.type = json.type;
		logger.debug(`fromJSON(json=${json}): this.inMemory → ${this.inMemory}`);
		this.id = json.id;
		this.name = json.name;

	logger.debug(`fromJSON(json=${json}): this.type → ${this.type}`);
	logger.debug(`<<< Exiting fromJSON(json=${json})`);
	}

}

export { Command };
