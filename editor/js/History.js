import * as Commands from './commands/Commands.js';
const logger = console;

class History {

	constructor( editor ) {
	logger.debug(`>>> Entering constructor(editor=${editor})`);

		this.editor = editor;
		this.undos = [];
		logger.debug(`constructor(editor=${editor}): editor → ${editor}`);
		logger.debug(`constructor(editor=${editor}): this.editor → ${this.editor}`);
		logger.debug(`constructor(editor=${editor}): this.undos → ${this.undos}`);
		this.redos = [];
		this.lastCmdTime = Date.now();
		this.idCounter = 0;

		this.historyDisabled = false;
		logger.debug(`constructor(editor=${editor}): this.redos → ${this.redos}`);
		this.config = editor.config;

		// signals

		logger.debug(`constructor(editor=${editor}): this.idCounter → ${this.idCounter}`);
		const scope = this;

		logger.debug(`constructor(editor=${editor}): this.historyDisabled → ${this.historyDisabled}`);
		this.editor.signals.startPlayer.add( function () {
		logger.debug('>>> Entering add()');

			scope.historyDisabled = true;
			logger.debug(`constructor(editor=${editor}): scope.historyDisabled → ${scope.historyDisabled}`);

		logger.debug('<<< Exiting add()');
		} );

		logger.debug(`constructor(editor=${editor}): this.config → ${this.config}`);
		this.editor.signals.stopPlayer.add( function () {

			scope.historyDisabled = false;

		} );

	logger.debug(`<<< Exiting constructor(editor=${editor})`);
	}

	execute( cmd, optionalName ) {
	logger.debug(`>>> Entering execute(cmd=${cmd},optionalName=${optionalName})`);

		const lastCmd = this.undos[ this.undos.length - 1 ];
		const timeDifference = Date.now() - this.lastCmdTime;
		logger.debug(`execute(cmd=${cmd},optionalName=${optionalName}): timeDifference → ${timeDifference}`);

		const isUpdatableCmd = lastCmd &&
			lastCmd.updatable &&
			cmd.updatable &&
			lastCmd.object === cmd.object &&
			lastCmd.type === cmd.type &&
			lastCmd.script === cmd.script &&
			lastCmd.attributeName === cmd.attributeName;

		logger.debug(`execute(cmd=${cmd},optionalName=${optionalName}): isUpdatableCmd → ${isUpdatableCmd}`);
		if ( isUpdatableCmd && cmd.type === 'SetScriptValueCommand' ) {

			// When the cmd.type is "SetScriptValueCommand" the timeDifference is ignored

			lastCmd.update( cmd );
			cmd = lastCmd;

		} else if ( isUpdatableCmd && timeDifference < 500 ) {

			lastCmd.update( cmd );
			cmd = lastCmd;

		} else {

			// the command is not updatable and is added as a new part of the history

			this.undos.push( cmd );
			cmd.id = ++ this.idCounter;
			logger.debug(`execute(cmd=${cmd},optionalName=${optionalName}): cmd.id → ${cmd.id}`);

		}

		cmd.name = ( optionalName !== undefined ) ? optionalName : cmd.name;
		cmd.execute();
		cmd.inMemory = true;
		logger.debug(`execute(cmd=${cmd},optionalName=${optionalName}): cmd.inMemory → ${cmd.inMemory}`);

		if ( this.config.getKey( 'settings/history' ) ) {

			cmd.json = cmd.toJSON();	// serialize the cmd immediately after execution and append the json to the cmd

		}

		this.lastCmdTime = Date.now();

		// clearing all the redo-commands

		this.redos = [];
		this.editor.signals.historyChanged.dispatch( cmd );
		logger.debug(`execute(cmd=${cmd},optionalName=${optionalName}): this.redos → ${this.redos}`);

	logger.debug(`<<< Exiting execute(cmd=${cmd},optionalName=${optionalName})`);
	}

	undo() {
	logger.debug('>>> Entering undo()');

		if ( this.historyDisabled ) {

			alert( this.editor.strings.getKey( 'prompt/history/forbid' ) );
			return;

		}

		let cmd = undefined;
		logger.debug(`undo(): cmd → ${cmd}`);

		if ( this.undos.length > 0 ) {

			cmd = this.undos.pop();

			if ( cmd.inMemory === false ) {

				cmd.fromJSON( cmd.json );

			}

		}

		if ( cmd !== undefined ) {

			cmd.undo();
			this.redos.push( cmd );
			this.editor.signals.historyChanged.dispatch( cmd );

		}

		logger.debug('<<< Exiting undo()');
		return cmd;

	}

	redo() {
	logger.debug('>>> Entering redo()');

		if ( this.historyDisabled ) {

			alert( this.editor.strings.getKey( 'prompt/history/forbid' ) );
			return;

		}

		let cmd = undefined;
		logger.debug(`redo(): cmd → ${cmd}`);

		if ( this.redos.length > 0 ) {

			cmd = this.redos.pop();

			if ( cmd.inMemory === false ) {

				cmd.fromJSON( cmd.json );

			}

		}

		if ( cmd !== undefined ) {

			cmd.execute();
			this.undos.push( cmd );
			this.editor.signals.historyChanged.dispatch( cmd );

		}

		logger.debug('<<< Exiting redo()');
		return cmd;

	}

	toJSON() {
	logger.debug('>>> Entering toJSON()');

		const history = {};
		history.undos = [];
		logger.debug(`toJSON(): history.undos → ${history.undos}`);
		history.redos = [];
		logger.debug(`toJSON(): history.redos → ${history.redos}`);

		if ( ! this.config.getKey( 'settings/history' ) ) {

			return history;

		}

		// Append Undos to History

		for ( let i = 0; i < this.undos.length; i ++ ) {

			if ( this.undos[ i ].hasOwnProperty( 'json' ) ) {

				history.undos.push( this.undos[ i ].json );

			}

		}

		// Append Redos to History

		for ( let i = 0; i < this.redos.length; i ++ ) {

			if ( this.redos[ i ].hasOwnProperty( 'json' ) ) {

				history.redos.push( this.redos[ i ].json );

			}

		}

		logger.debug('<<< Exiting toJSON()');
		return history;

	}

	fromJSON( json ) {
	logger.debug(`>>> Entering fromJSON(json=${json})`);

		if ( json === undefined ) return;

		for ( let i = 0; i < json.undos.length; i ++ ) {

			const cmdJSON = json.undos[ i ];
			const cmd = new Commands[ cmdJSON.type ]( this.editor ); // creates a new object of type "json.type"
			cmd.json = cmdJSON;
			cmd.id = cmdJSON.id;
			logger.debug(`fromJSON(json=${json}): cmd.json → ${cmd.json}`);
			logger.debug(`fromJSON(json=${json}): cmd.id → ${cmd.id}`);
			cmd.name = cmdJSON.name;
			logger.debug(`fromJSON(json=${json}): cmd.name → ${cmd.name}`);
			this.undos.push( cmd );
			this.idCounter = ( cmdJSON.id > this.idCounter ) ? cmdJSON.id : this.idCounter; // set last used idCounter

		}

		for ( let i = 0; i < json.redos.length; i ++ ) {

			const cmdJSON = json.redos[ i ];
			const cmd = new Commands[ cmdJSON.type ]( this.editor ); // creates a new object of type "json.type"
			logger.debug(`fromJSON(json=${json}): cmd → ${cmd}`);
			cmd.json = cmdJSON;
			cmd.id = cmdJSON.id;
			cmd.name = cmdJSON.name;
			this.redos.push( cmd );
			this.idCounter = ( cmdJSON.id > this.idCounter ) ? cmdJSON.id : this.idCounter; // set last used idCounter

		}

		// Select the last executed undo-command
		this.editor.signals.historyChanged.dispatch( this.undos[ this.undos.length - 1 ] );

	logger.debug(`<<< Exiting fromJSON(json=${json})`);
	}

	clear() {
	logger.debug('>>> Entering clear()');

		this.undos = [];
		this.redos = [];
		logger.debug(`clear(): this.undos → ${this.undos}`);
		this.idCounter = 0;

		logger.debug(`clear(): this.redos → ${this.redos}`);
		this.editor.signals.historyChanged.dispatch();

	logger.debug(`clear(): this.idCounter → ${this.idCounter}`);
	logger.debug('<<< Exiting clear()');
	}

	goToState( id ) {
	logger.debug(`>>> Entering goToState(id=${id})`);

		if ( this.historyDisabled ) {

			alert( this.editor.strings.getKey( 'prompt/history/forbid' ) );
			return;

		}

		this.editor.signals.sceneGraphChanged.active = false;
		this.editor.signals.historyChanged.active = false;

		let cmd = this.undos.length > 0 ? this.undos[ this.undos.length - 1 ] : undefined;	// next cmd to pop
		logger.debug(`goToState(id=${id}): cmd → ${cmd}`);

		if ( cmd === undefined || id > cmd.id ) {

			cmd = this.redo();
			while ( cmd !== undefined && id > cmd.id ) {

				cmd = this.redo();

			}

		} else {

			while ( true ) {

				cmd = this.undos[ this.undos.length - 1 ];	// next cmd to pop

				if ( cmd === undefined || id === cmd.id ) break;

				this.undo();

			}

		}

		this.editor.signals.sceneGraphChanged.active = true;
		this.editor.signals.historyChanged.active = true;

		this.editor.signals.sceneGraphChanged.dispatch();
		this.editor.signals.historyChanged.dispatch( cmd );

	logger.debug(`<<< Exiting goToState(id=${id})`);
	}

	enableSerialization( id ) {
	logger.debug(`>>> Entering enableSerialization(id=${id})`);

		/**
		 * because there might be commands in this.undos and this.redos
		 * which have not been serialized with .toJSON() we go back
		 * to the oldest command and redo one command after the other
		 * while also calling .toJSON() on them.
		 */

		this.goToState( - 1 );

		this.editor.signals.sceneGraphChanged.active = false;
		this.editor.signals.historyChanged.active = false;

		let cmd = this.redo();
		logger.debug(`enableSerialization(id=${id}): cmd → ${cmd}`);
		while ( cmd !== undefined ) {

			if ( ! cmd.hasOwnProperty( 'json' ) ) {

				cmd.json = cmd.toJSON();

			}

			cmd = this.redo();

		}

		this.editor.signals.sceneGraphChanged.active = true;
		this.editor.signals.historyChanged.active = true;

		this.goToState( id );

	logger.debug(`<<< Exiting enableSerialization(id=${id})`);
	}

}

export { History };
