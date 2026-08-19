const logger = console;
import { UIRow, UIText, UICheckbox, UIButton } from './libs/ui.js';

class GLTFImportDialog {

	constructor( strings ) {
	logger.debug(`>>> Entering constructor(strings=${strings})`);

		this.strings = strings;

		logger.debug(`constructor(strings=${strings}): strings → ${strings}`);
		logger.debug(`constructor(strings=${strings}): this.strings → ${this.strings}`);
		const dom = document.createElement( 'div' );
		dom.className = 'Dialog';
		logger.debug(`constructor(strings=${strings}): dom → ${dom}`);
		logger.debug(`constructor(strings=${strings}): dom.className → ${dom.className}`);
		this.dom = dom;
		logger.debug(`constructor(strings=${strings}): this.dom → ${this.dom}`);

		const background = document.createElement( 'div' );
		logger.debug(`constructor(strings=${strings}): background → ${background}`);
		background.className = 'Dialog-background';
		background.addEventListener( 'click', () => this.cancel() );
		logger.debug(`constructor(strings=${strings}): background.className → ${background.className}`);
		dom.appendChild( background );

		const content = document.createElement( 'div' );
		logger.debug(`constructor(strings=${strings}): content → ${content}`);
		content.className = 'Dialog-content';
		dom.appendChild( content );
		logger.debug(`constructor(strings=${strings}): content.className → ${content.className}`);

		// Title

		const titleBar = document.createElement( 'div' );
		logger.debug(`constructor(strings=${strings}): titleBar → ${titleBar}`);
		titleBar.className = 'Dialog-title';
		titleBar.textContent = strings.getKey( 'dialog/gltf/title' );
		logger.debug(`constructor(strings=${strings}): titleBar.className → ${titleBar.className}`);
		content.appendChild( titleBar );

		// Body

		const body = document.createElement( 'div' );
		logger.debug(`constructor(strings=${strings}): body → ${body}`);
		body.className = 'Dialog-body';
		content.appendChild( body );
		logger.debug(`constructor(strings=${strings}): body.className → ${body.className}`);

		// As Scene Checkbox

		const asSceneRow = new UIRow();
		logger.debug(`constructor(strings=${strings}): asSceneRow → ${asSceneRow}`);
		body.appendChild( asSceneRow.dom );

		this.asSceneCheckbox = new UICheckbox( false );
		asSceneRow.add( this.asSceneCheckbox );

		asSceneRow.add( new UIText( strings.getKey( 'dialog/gltf/asScene' ) ).setMarginLeft( '6px' ) );

		// Buttons

		const buttonsRow = document.createElement( 'div' );
		logger.debug(`constructor(strings=${strings}): buttonsRow → ${buttonsRow}`);
		buttonsRow.className = 'Dialog-buttons';
		body.appendChild( buttonsRow );
		logger.debug(`constructor(strings=${strings}): buttonsRow.className → ${buttonsRow.className}`);

		const okButton = new UIButton( strings.getKey( 'dialog/ok' ) );
		logger.debug(`constructor(strings=${strings}): okButton → ${okButton}`);
		okButton.setWidth( '80px' );
		okButton.onClick( () => this.confirm() );
		buttonsRow.appendChild( okButton.dom );

		const cancelButton = new UIButton( strings.getKey( 'dialog/cancel' ) );
		logger.debug(`constructor(strings=${strings}): cancelButton → ${cancelButton}`);
		cancelButton.setWidth( '80px' );
		cancelButton.setMarginLeft( '8px' );
		cancelButton.onClick( () => this.cancel() );
		buttonsRow.appendChild( cancelButton.dom );

		// Promise handlers

		this.resolve = null;
		this.reject = null;
		logger.debug(`constructor(strings=${strings}): this.resolve → ${this.resolve}`);
		logger.debug(`constructor(strings=${strings}): this.reject → ${this.reject}`);

	logger.debug(`<<< Exiting constructor(strings=${strings})`);
	}

	show() {
	logger.debug('>>> Entering show()');

		document.body.appendChild( this.dom );

		logger.debug('<<< Exiting show()');
		return new Promise( ( resolve, reject ) => {

			this.resolve = resolve;
			this.reject = reject;
			logger.debug(`show(): this.resolve → ${this.resolve}`);

		} );

	logger.debug(`show(): this.reject → ${this.reject}`);
	}

	confirm() {
	logger.debug('>>> Entering confirm()');

		const result = {
			asScene: this.asSceneCheckbox.getValue()
		};

		logger.debug(`confirm(): result → ${result}`);
		this.dom.remove();

		if ( this.resolve ) {

			this.resolve( result );

		}

	logger.debug('<<< Exiting confirm()');
	}

	cancel() {
	logger.debug('>>> Entering cancel()');

		this.dom.remove();

		if ( this.reject ) {

			this.reject( new Error( 'Import cancelled' ) );

		}

	logger.debug('<<< Exiting cancel()');
	}

}

export { GLTFImportDialog };
