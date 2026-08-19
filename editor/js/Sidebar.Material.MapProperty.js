import * as THREE from 'three';
const logger = console;

import { UIButton, UICheckbox, UIDiv, UINumber, UIRow, UIText } from './libs/ui.js';
import { UITexture } from './libs/ui.three.js';
import { SetMaterialMapCommand } from './commands/SetMaterialMapCommand.js';
import { SetMaterialValueCommand } from './commands/SetMaterialValueCommand.js';
import { SetMaterialRangeCommand } from './commands/SetMaterialRangeCommand.js';
import { SetMaterialVectorCommand } from './commands/SetMaterialVectorCommand.js';
import { SetTextureParametersCommand } from './commands/SetTextureParametersCommand.js';
import { TextureParametersDialog } from './TextureParametersDialog.js';

function SidebarMaterialMapProperty( editor, property, name ) {
logger.debug(`>>> Entering SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name})`);

	const signals = editor.signals;

	const container = new UIRow();
	logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): container → ${container}`);
	container.add( new UIText( name ).setClass( 'Label' ) );

	const enabled = new UICheckbox( false ).setMarginRight( '8px' ).onChange( onChange );
	logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): enabled → ${enabled}`);
	container.add( enabled );

	const map = new UITexture( editor ).onChange( onMapChange );
	logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): map → ${map}`);
	container.add( map );

	const settings = new UIButton( '⚙' ).setClass( 'TextureSettingsButton' ).setMarginRight( '4px' ).onClick( onSettingsClick );
	logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): settings → ${settings}`);
	settings.setDisabled( true );
	container.add( settings );

	const mapType = property.replace( 'Map', '' );
	logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): mapType → ${mapType}`);

	const colorMaps = [ 'map', 'emissiveMap', 'sheenColorMap', 'specularColorMap', 'envMap' ];
	logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): colorMaps → ${colorMaps}`);

	let intensity;

	if ( property === 'aoMap' ) {

		intensity = new UINumber( 1 ).setWidth( '30px' ).setRange( 0, 1 ).onChange( onIntensityChange );
		container.add( intensity );
		logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): intensity → ${intensity}`);

	}

	let scale;

	if ( property === 'bumpMap' || property === 'displacementMap' ) {

		scale = new UINumber().setWidth( '30px' ).onChange( onScaleChange );
		container.add( scale );
		logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): scale → ${scale}`);

	}

	let scaleX, scaleY;

	if ( property === 'normalMap' || property === 'clearcoatNormalMap' ) {

		scaleX = new UINumber().setWidth( '30px' ).onChange( onScaleXYChange );
		container.add( scaleX );

		scaleY = new UINumber().setWidth( '30px' ).onChange( onScaleXYChange );
		container.add( scaleY );

	}

	let rangeMin, rangeMax;

	if ( property === 'iridescenceThicknessMap' ) {

		const range = new UIDiv().setMarginLeft( '3px' );
		logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): range → ${range}`);
		container.add( range );

		const rangeMinRow = new UIRow().setMarginBottom( '0px' ).setStyle( 'min-height', '0px' );
		logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): rangeMinRow → ${rangeMinRow}`);
		range.add( rangeMinRow );

		rangeMinRow.add( new UIText( 'min:' ).setWidth( '35px' ) );

		rangeMin = new UINumber().setWidth( '40px' ).onChange( onRangeChange );
		rangeMinRow.add( rangeMin );

		const rangeMaxRow = new UIRow().setMarginBottom( '6px' ).setStyle( 'min-height', '0px' );
		logger.debug(`SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name}): rangeMaxRow → ${rangeMaxRow}`);
		range.add( rangeMaxRow );

		rangeMaxRow.add( new UIText( 'max:' ).setWidth( '35px' ) );

		rangeMax = new UINumber().setWidth( '40px' ).onChange( onRangeChange );
		rangeMaxRow.add( rangeMax );

		// Additional settings for iridescenceThicknessMap
		// Please add conditional if more maps are having a range property
		rangeMin.setPrecision( 0 ).setRange( 0, Infinity ).setNudge( 1 ).setStep( 10 ).setUnit( 'nm' );
		rangeMax.setPrecision( 0 ).setRange( 0, Infinity ).setNudge( 1 ).setStep( 10 ).setUnit( 'nm' );

	}

	let object = null;
	let materialSlot = null;
	let material = null;
	logger.debug(`<<< Exiting SidebarMaterialMapProperty(editor=${editor},property=${property},name=${name})`);

	function onChange() {

		const newMap = enabled.getValue() ? map.getValue() : null;

		if ( material[ property ] !== newMap ) {

			if ( newMap !== null ) {

				const geometry = object.geometry;

				if ( geometry.hasAttribute( 'uv' ) === false ) console.warn( 'Geometry doesn\'t have uvs:', geometry );

				if ( property === 'envMap' ) newMap.mapping = THREE.EquirectangularReflectionMapping;

			}

			editor.execute( new SetMaterialMapCommand( editor, object, property, newMap, materialSlot ) );

		}

	}

	async function onSettingsClick() {
	logger.debug('>>> Entering onSettingsClick()');

		const texture = map.getValue();
		logger.debug(`onSettingsClick(): texture → ${texture}`);
		if ( texture === null ) return;

		const dialog = new TextureParametersDialog( editor, texture );
		logger.debug(`onSettingsClick(): dialog → ${dialog}`);

		try {

			const parameters = await dialog.show();
			logger.debug(`onSettingsClick(): parameters → ${parameters}`);
			editor.execute( new SetTextureParametersCommand( editor, texture, parameters ) );

		} catch ( e ) {
		logger.error('Exception in onSettingsClick():', e.message, e);

			// Edit cancelled

		}

	logger.debug('<<< Exiting onSettingsClick()');
	}

	function onMapChange( texture ) {
	logger.debug(`>>> Entering onMapChange(texture=${texture})`);

		if ( texture !== null ) {

			if ( colorMaps.includes( property ) && texture.isDataTexture !== true && texture.colorSpace !== THREE.SRGBColorSpace ) {

				texture.colorSpace = THREE.SRGBColorSpace;
				logger.debug(`onMapChange(texture=${texture}): texture.colorSpace → ${texture.colorSpace}`);
				material.needsUpdate = true;

			}

		}

		enabled.setDisabled( false );
		settings.setDisabled( texture === null );

		onChange();

	logger.debug(`<<< Exiting onMapChange(texture=${texture})`);
	}

	function onIntensityChange() {
	logger.debug('>>> Entering onIntensityChange()');

		if ( material[ `${ property }Intensity` ] !== intensity.getValue() ) {

			editor.execute( new SetMaterialValueCommand( editor, object, `${ property }Intensity`, intensity.getValue(), materialSlot ) );

		}

	logger.debug('<<< Exiting onIntensityChange()');
	}

	function onScaleChange() {
	logger.debug('>>> Entering onScaleChange()');

		if ( material[ `${ mapType }Scale` ] !== scale.getValue() ) {

			editor.execute( new SetMaterialValueCommand( editor, object, `${ mapType }Scale`, scale.getValue(), materialSlot ) );

		}

	logger.debug('<<< Exiting onScaleChange()');
	}

	function onScaleXYChange() {
	logger.debug('>>> Entering onScaleXYChange()');

		const value = [ scaleX.getValue(), scaleY.getValue() ];
		logger.debug(`onScaleXYChange(): value → ${value}`);

		if ( material[ `${ mapType }Scale` ].x !== value[ 0 ] || material[ `${ mapType }Scale` ].y !== value[ 1 ] ) {

			editor.execute( new SetMaterialVectorCommand( editor, object, `${ mapType }Scale`, value, materialSlot ) );

		}

	logger.debug('<<< Exiting onScaleXYChange()');
	}

	function onRangeChange() {
	logger.debug('>>> Entering onRangeChange()');

		const value = [ rangeMin.getValue(), rangeMax.getValue() ];
		logger.debug(`onRangeChange(): value → ${value}`);

		if ( material[ `${ mapType }Range` ][ 0 ] !== value[ 0 ] || material[ `${ mapType }Range` ][ 1 ] !== value[ 1 ] ) {

			editor.execute( new SetMaterialRangeCommand( editor, object, `${ mapType }Range`, value[ 0 ], value[ 1 ], materialSlot ) );

		}

	logger.debug('<<< Exiting onRangeChange()');
	}

	function update( currentObject, currentMaterialSlot = 0 ) {
	logger.debug(`>>> Entering update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);

		object = currentObject;
		materialSlot = currentMaterialSlot;

		if ( object === null ) return;
		if ( object.material === undefined ) return;

		material = editor.getObjectMaterial( object, materialSlot );

		if ( property in material ) {

			if ( material[ property ] !== null ) {

				map.setValue( material[ property ] );

			}

			enabled.setValue( material[ property ] !== null );
			enabled.setDisabled( map.getValue() === null );
			settings.setDisabled( map.getValue() === null );

			if ( intensity !== undefined ) {

				intensity.setValue( material[ `${ property }Intensity` ] );

			}

			if ( scale !== undefined ) {

				scale.setValue( material[ `${ mapType }Scale` ] );

			}

			if ( scaleX !== undefined ) {

				scaleX.setValue( material[ `${ mapType }Scale` ].x );
				scaleY.setValue( material[ `${ mapType }Scale` ].y );

			}

			if ( rangeMin !== undefined ) {

				rangeMin.setValue( material[ `${ mapType }Range` ][ 0 ] );
				rangeMax.setValue( material[ `${ mapType }Range` ][ 1 ] );

			}

			container.setDisplay( '' );

		} else {

			container.setDisplay( 'none' );

		}

	logger.debug(`<<< Exiting update(currentObject=${currentObject},currentMaterialSlot=${currentMaterialSlot})`);
	}

	//

	signals.objectSelected.add( function ( selected ) {
	logger.debug('>>> Entering add()');

		map.setValue( null );

		update( selected );

	} );

	signals.materialChanged.add( update );

	logger.debug('<<< Exiting add()');
	return container;

}

export { SidebarMaterialMapProperty };
