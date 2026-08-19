import * as THREE from 'three';
const logger = console;

import { UIButton, UICheckbox, UIDiv, UINumber, UIRow, UISelect, UIText } from './libs/ui.js';
import { renderToCanvas } from './libs/ui.three.js';

class TextureParametersDialog {

	constructor( editor, texture ) {
	logger.debug(`>>> Entering constructor(editor=${editor},texture=${texture})`);

		this.editor = editor;

		logger.debug(`constructor(editor=${editor},texture=${texture}): editor → ${editor}`);
		logger.debug(`constructor(editor=${editor},texture=${texture}): this.editor → ${this.editor}`);
		logger.debug(`constructor(editor=${editor},texture=${texture}): texture → ${texture}`);
		this.strings = editor.strings;
		logger.debug(`constructor(editor=${editor},texture=${texture}): this.strings → ${this.strings}`);
		this.texture = texture;
		logger.debug(`constructor(editor=${editor},texture=${texture}): this.texture → ${this.texture}`);

		const dom = new UIDiv();
		dom.setClass( 'Dialog' );
		logger.debug(`constructor(editor=${editor},texture=${texture}): dom → ${dom}`);
		this.dom = dom.dom;

		logger.debug(`constructor(editor=${editor},texture=${texture}): this.dom → ${this.dom}`);
		const background = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): background → ${background}`);
		background.setClass( 'Dialog-background' );
		background.dom.addEventListener( 'click', () => this.cancel() );
		dom.add( background );

		const content = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): content → ${content}`);
		content.setClass( 'Dialog-content TextureParametersDialog-content' );
		dom.add( content );

		// Title

		const titleBar = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): titleBar → ${titleBar}`);
		titleBar.setClass( 'Dialog-title' );
		titleBar.setTextContent( this.strings.getKey( 'dialog/texture/title' ) );
		content.add( titleBar );

		// Body (split into preview + form)

		const body = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): body → ${body}`);
		body.setClass( 'Dialog-body TextureParametersDialog-body' );
		content.add( body );

		const split = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): split → ${split}`);
		split.setClass( 'TextureParametersDialog-split' );
		body.add( split );

		// Preview

		const previewWrapper = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): previewWrapper → ${previewWrapper}`);
		previewWrapper.setClass( 'TextureParametersDialog-preview' );
		split.add( previewWrapper );

		previewWrapper.add( createGroupHeading( this.strings.getKey( 'dialog/texture/group/preview' ) ) );

		const previewCanvas = document.createElement( 'canvas' );
		logger.debug(`constructor(editor=${editor},texture=${texture}): previewCanvas → ${previewCanvas}`);
		previewCanvas.width = 400;
		logger.debug(`constructor(editor=${editor},texture=${texture}): previewCanvas.width → ${previewCanvas.width}`);
		previewCanvas.height = 400;
		logger.debug(`constructor(editor=${editor},texture=${texture}): previewCanvas.height → ${previewCanvas.height}`);
		previewWrapper.dom.appendChild( previewCanvas );

		this.previewCanvas = previewCanvas;
		this.previewContext = previewCanvas.getContext( '2d' );
		logger.debug(`constructor(editor=${editor},texture=${texture}): this.previewCanvas → ${this.previewCanvas}`);
		this.previewTexture = texture.clone();

		const updatePreview = () => this.updatePreview();

		// Form

		const form = new UIDiv();
		logger.debug(`constructor(editor=${editor},texture=${texture}): form → ${form}`);
		form.setClass( 'TextureParametersDialog-form' );
		split.add( form );

		// Mapping group

		logger.debug(`<<< Exiting constructor(editor=${editor},texture=${texture})`);
		form.add( createGroupHeading( this.strings.getKey( 'dialog/texture/group/mapping' ) ) );

		this.mapping = new UISelect().setOptions( {
			[ THREE.UVMapping ]: 'UV',
			[ THREE.EquirectangularReflectionMapping ]: 'Equirectangular Reflection',
			[ THREE.EquirectangularRefractionMapping ]: 'Equirectangular Refraction',
			[ THREE.CubeReflectionMapping ]: 'Cube Reflection',
			[ THREE.CubeRefractionMapping ]: 'Cube Refraction',
			[ THREE.CubeUVReflectionMapping ]: 'CubeUV Reflection'
		} ).setValue( texture.mapping ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/mapping' ), this.mapping ) );

		const wrapOptions = {
			[ THREE.RepeatWrapping ]: 'Repeat',
			[ THREE.ClampToEdgeWrapping ]: 'Clamp To Edge',
			[ THREE.MirroredRepeatWrapping ]: 'Mirrored Repeat'
		};

		this.wrapS = new UISelect().setOptions( wrapOptions ).setValue( texture.wrapS ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/wrapS' ), this.wrapS ) );

		this.wrapT = new UISelect().setOptions( wrapOptions ).setValue( texture.wrapT ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/wrapT' ), this.wrapT ) );

		// Filtering group

		form.add( createGroupHeading( this.strings.getKey( 'dialog/texture/group/filtering' ) ) );

		this.minFilter = new UISelect().setOptions( {
			[ THREE.NearestFilter ]: 'Nearest',
			[ THREE.NearestMipmapNearestFilter ]: 'Nearest Mipmap Nearest',
			[ THREE.NearestMipmapLinearFilter ]: 'Nearest Mipmap Linear',
			[ THREE.LinearFilter ]: 'Linear',
			[ THREE.LinearMipmapNearestFilter ]: 'Linear Mipmap Nearest',
			[ THREE.LinearMipmapLinearFilter ]: 'Linear Mipmap Linear'
		} ).setValue( texture.minFilter ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/minFilter' ), this.minFilter ) );

		this.magFilter = new UISelect().setOptions( {
			[ THREE.NearestFilter ]: 'Nearest',
			[ THREE.LinearFilter ]: 'Linear'
		} ).setValue( texture.magFilter ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/magFilter' ), this.magFilter ) );

		this.anisotropy = new UINumber( texture.anisotropy ).setPrecision( 0 ).setRange( 1, 16 ).setNudge( 1 ).setStep( 1 ).setWidth( '60px' ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/anisotropy' ), this.anisotropy ) );

		// Transform group

		form.add( createGroupHeading( this.strings.getKey( 'dialog/texture/group/transform' ) ) );

		this.offsetX = new UINumber( texture.offset.x ).setWidth( '60px' ).onChange( updatePreview );
		this.offsetY = new UINumber( texture.offset.y ).setWidth( '60px' ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/offset' ), this.offsetX, this.offsetY ) );

		this.repeatX = new UINumber( texture.repeat.x ).setWidth( '60px' ).onChange( updatePreview );
		this.repeatY = new UINumber( texture.repeat.y ).setWidth( '60px' ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/repeat' ), this.repeatX, this.repeatY ) );

		this.centerX = new UINumber( texture.center.x ).setWidth( '60px' ).onChange( updatePreview );
		this.centerY = new UINumber( texture.center.y ).setWidth( '60px' ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/center' ), this.centerX, this.centerY ) );

		this.rotation = new UINumber( texture.rotation * THREE.MathUtils.RAD2DEG ).setStep( 10 ).setNudge( 0.1 ).setUnit( '°' ).setWidth( '60px' ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/rotation' ), this.rotation ) );

		// Color group

		form.add( createGroupHeading( this.strings.getKey( 'dialog/texture/group/color' ) ) );

		this.premultiplyAlpha = new UICheckbox( texture.premultiplyAlpha ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/premultiplyAlpha' ), this.premultiplyAlpha ) );

		this.colorSpace = new UISelect().setOptions( {
			[ THREE.NoColorSpace ]: 'No Color Space',
			[ THREE.SRGBColorSpace ]: 'sRGB',
			[ THREE.LinearSRGBColorSpace ]: 'Linear sRGB'
		} ).setValue( texture.colorSpace ).onChange( updatePreview );
		form.add( createRow( this.strings.getKey( 'dialog/texture/colorSpace' ), this.colorSpace ) );

		updatePreview();

		// Buttons

		const buttonsRow = new UIDiv();
		buttonsRow.setClass( 'Dialog-buttons' );
		body.add( buttonsRow );

		const okButton = new UIButton( this.strings.getKey( 'dialog/ok' ) );
		okButton.setWidth( '80px' );
		okButton.onClick( () => this.confirm() );
		buttonsRow.add( okButton );

		const cancelButton = new UIButton( this.strings.getKey( 'dialog/cancel' ) );
		cancelButton.setWidth( '80px' );
		cancelButton.setMarginLeft( '8px' );
		cancelButton.onClick( () => this.cancel() );
		buttonsRow.add( cancelButton );

		// Promise handlers

		this.resolve = null;
		this.reject = null;

	logger.debug(`constructor(editor=${editor},texture=${texture}): this.resolve → ${this.resolve}`);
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

	getCurrentParameters() {
	logger.debug('>>> Entering getCurrentParameters()');

		logger.debug('<<< Exiting getCurrentParameters()');
		return {
			mapping: parseInt( this.mapping.getValue() ),
			wrapS: parseInt( this.wrapS.getValue() ),
			wrapT: parseInt( this.wrapT.getValue() ),
			magFilter: parseInt( this.magFilter.getValue() ),
			minFilter: parseInt( this.minFilter.getValue() ),
			anisotropy: this.anisotropy.getValue(),
			offset: { x: this.offsetX.getValue(), y: this.offsetY.getValue() },
			repeat: { x: this.repeatX.getValue(), y: this.repeatY.getValue() },
			center: { x: this.centerX.getValue(), y: this.centerY.getValue() },
			rotation: this.rotation.getValue() * THREE.MathUtils.DEG2RAD,
			premultiplyAlpha: this.premultiplyAlpha.getValue(),
			colorSpace: this.colorSpace.getValue()
		};

	}

	updatePreview() {
	logger.debug('>>> Entering updatePreview()');

		applyParameters( this.previewTexture, this.getCurrentParameters() );

		const rendered = renderToCanvas( this.previewTexture );
		logger.debug(`updatePreview(): rendered → ${rendered}`);

		const canvas = this.previewCanvas;
		const context = this.previewContext;
		context.clearRect( 0, 0, canvas.width, canvas.height );

		if ( rendered.width === 0 || rendered.height === 0 ) return;

		const scale = Math.min( canvas.width / rendered.width, canvas.height / rendered.height );
		logger.debug(`updatePreview(): scale → ${scale}`);
		const w = rendered.width * scale;
		const h = rendered.height * scale;
		context.drawImage( rendered, ( canvas.width - w ) / 2, ( canvas.height - h ) / 2, w, h );

	logger.debug('<<< Exiting updatePreview()');
	}

	confirm() {
	logger.debug('>>> Entering confirm()');

		const result = this.getCurrentParameters();
		logger.debug(`confirm(): result → ${result}`);

		this.previewTexture.dispose();
		this.dom.remove();

		if ( this.resolve ) this.resolve( result );

	logger.debug('<<< Exiting confirm()');
	}

	cancel() {
	logger.debug('>>> Entering cancel()');

		this.previewTexture.dispose();
		this.dom.remove();

		if ( this.reject ) this.reject( new Error( 'Texture parameters edit cancelled' ) );

	logger.debug('<<< Exiting cancel()');
	}

}

function createRow( label, ...inputs ) {
logger.debug(`>>> Entering createRow(label=${label},inputs=${inputs})`);

	const row = new UIRow();
	logger.debug(`createRow(label=${label},inputs=${inputs}): row → ${row}`);
	row.add( new UIText( label ).setClass( 'Label' ) );

	for ( const input of inputs ) {

		row.add( input );

	}

	logger.debug(`<<< Exiting createRow(label=${label},inputs=${inputs})`);
	return row;

}

function createGroupHeading( label ) {
logger.debug(`>>> Entering createGroupHeading(label=${label})`);

	const heading = new UIText( label );
	logger.debug(`createGroupHeading(label=${label}): heading → ${heading}`);
	heading.setClass( 'TextureParametersDialog-groupHeading' );
	heading.setStyle( 'display', [ 'block' ] );
	logger.debug(`<<< Exiting createGroupHeading(label=${label})`);
	return heading;

}

function applyParameters( texture, p ) {
logger.debug(`>>> Entering applyParameters(texture=${texture},p=${p})`);

	texture.mapping = p.mapping;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.mapping → ${texture.mapping}`);
	texture.wrapS = p.wrapS;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.wrapS → ${texture.wrapS}`);
	texture.wrapT = p.wrapT;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.wrapT → ${texture.wrapT}`);
	texture.magFilter = p.magFilter;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.magFilter → ${texture.magFilter}`);
	texture.minFilter = p.minFilter;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.minFilter → ${texture.minFilter}`);
	texture.anisotropy = p.anisotropy;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.anisotropy → ${texture.anisotropy}`);
	texture.offset.set( p.offset.x, p.offset.y );
	texture.repeat.set( p.repeat.x, p.repeat.y );
	texture.center.set( p.center.x, p.center.y );
	texture.rotation = p.rotation;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.rotation → ${texture.rotation}`);
	texture.premultiplyAlpha = p.premultiplyAlpha;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.premultiplyAlpha → ${texture.premultiplyAlpha}`);
	texture.colorSpace = p.colorSpace;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.colorSpace → ${texture.colorSpace}`);
	texture.needsUpdate = true;
	logger.debug(`applyParameters(texture=${texture},p=${p}): texture.needsUpdate → ${texture.needsUpdate}`);

logger.debug(`<<< Exiting applyParameters(texture=${texture},p=${p})`);
}

export { TextureParametersDialog };
