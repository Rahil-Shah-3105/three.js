import * as THREE from 'three';
const logger = console;
import { WebGPURenderer } from 'three/webgpu';

import { UINumber, UIPanel, UIRow, UISelect, UIText } from './libs/ui.js';
import { UIBoolean } from './libs/ui.three.js';

function SidebarProjectRenderer( editor ) {
logger.debug(`>>> Entering SidebarProjectRenderer(editor=${editor})`);

	const config = editor.config;
	logger.debug(`SidebarProjectRenderer(editor=${editor}): config → ${config}`);
	const signals = editor.signals;
	const strings = editor.strings;

	let currentRenderer = null;

	const container = new UIPanel();
	logger.debug(`SidebarProjectRenderer(editor=${editor}): container → ${container}`);
	container.setBorderTop( '0px' );

	// Camera

	const cameraRow = new UIRow();
	logger.debug(`SidebarProjectRenderer(editor=${editor}): cameraRow → ${cameraRow}`);
	container.add( cameraRow );

	cameraRow.add( new UIText( strings.getKey( 'sidebar/project/camera' ) ).setClass( 'Label' ) );

	const cameraTypeSelect = new UISelect().setOptions( {
		'perspective': 'Perspective',
		'orthographic': 'Orthographic'
	} ).setWidth( '150px' ).onChange( function () {

		editor.setCameraType( this.getValue() );

	} );
	cameraTypeSelect.setValue( config.getKey( 'project/camera' ) );
	logger.debug(`SidebarProjectRenderer(editor=${editor}): cameraTypeSelect → ${cameraTypeSelect}`);
	cameraRow.add( cameraTypeSelect );

	if ( config.getKey( 'project/camera' ) === 'orthographic' ) {

		editor.setCameraType( 'orthographic' );

	}

	// Renderer

	const rendererRow = new UIRow();
	logger.debug(`SidebarProjectRenderer(editor=${editor}): rendererRow → ${rendererRow}`);
	container.add( rendererRow );

	logger.debug(`<<< Exiting SidebarProjectRenderer(editor=${editor})`);
	rendererRow.add( new UIText( strings.getKey( 'sidebar/project/renderer' ) ).setClass( 'Label' ) );

	const rendererTypeSelect = new UISelect().setOptions( {
		'WebGLRenderer': 'WebGL',
		'WebGPURenderer': 'WebGPU'
	} ).setWidth( '150px' ).onChange( createRenderer );
	rendererTypeSelect.setValue( config.getKey( 'project/renderer/type' ) );
	rendererRow.add( rendererTypeSelect );

	// Antialias

	const antialiasRow = new UIRow();
	container.add( antialiasRow );

	antialiasRow.add( new UIText( strings.getKey( 'sidebar/project/antialias' ) ).setClass( 'Label' ) );

	const antialiasBoolean = new UIBoolean( config.getKey( 'project/renderer/antialias' ) ).onChange( createRenderer );
	antialiasRow.add( antialiasBoolean );

	// Shadows

	const shadowsRow = new UIRow();
	container.add( shadowsRow );

	shadowsRow.add( new UIText( strings.getKey( 'sidebar/project/shadows' ) ).setClass( 'Label' ) );

	const shadowsBoolean = new UIBoolean( config.getKey( 'project/renderer/shadows' ) ).onChange( updateShadows );
	shadowsRow.add( shadowsBoolean );

	const shadowTypeSelect = new UISelect().setOptions( {
		0: 'Basic',
		1: 'PCF',
		3: 'VSM'
	} ).setWidth( '125px' ).onChange( updateShadows );
	shadowTypeSelect.setValue( config.getKey( 'project/renderer/shadowType' ) );
	shadowsRow.add( shadowTypeSelect );

	function updateShadows() {
	logger.debug('>>> Entering updateShadows()');

		currentRenderer.shadowMap.enabled = shadowsBoolean.getValue();
		currentRenderer.shadowMap.type = parseFloat( shadowTypeSelect.getValue() );

		signals.rendererUpdated.dispatch();

	logger.debug('<<< Exiting updateShadows()');
	}

	// Tonemapping

	const toneMappingRow = new UIRow();
	container.add( toneMappingRow );

	toneMappingRow.add( new UIText( strings.getKey( 'sidebar/project/toneMapping' ) ).setClass( 'Label' ) );

	const toneMappingSelect = new UISelect().setOptions( {
		0: 'No',
		1: 'Linear',
		2: 'Reinhard',
		3: 'Cineon',
		4: 'ACESFilmic',
		6: 'AgX',
		7: 'Neutral'
	} ).setWidth( '120px' ).onChange( updateToneMapping );
	toneMappingSelect.setValue( config.getKey( 'project/renderer/toneMapping' ) );
	toneMappingRow.add( toneMappingSelect );

	const toneMappingExposure = new UINumber( config.getKey( 'project/renderer/toneMappingExposure' ) );
	toneMappingExposure.setDisplay( toneMappingSelect.getValue() === '0' ? 'none' : '' );
	toneMappingExposure.setWidth( '30px' ).setMarginLeft( '10px' );
	toneMappingExposure.setRange( 0, 10 );
	toneMappingExposure.onChange( updateToneMapping );
	toneMappingRow.add( toneMappingExposure );

	function updateToneMapping() {
	logger.debug('>>> Entering updateToneMapping()');

		toneMappingExposure.setDisplay( toneMappingSelect.getValue() === '0' ? 'none' : '' );

		currentRenderer.toneMapping = parseFloat( toneMappingSelect.getValue() );
		currentRenderer.toneMappingExposure = toneMappingExposure.getValue();
		signals.rendererUpdated.dispatch();

	logger.debug('<<< Exiting updateToneMapping()');
	}

	//

	async function createRenderer() {
	logger.debug('>>> Entering createRenderer()');

		const rendererType = rendererTypeSelect.getValue();
		logger.debug(`createRenderer(): rendererType → ${rendererType}`);
		const antialias = antialiasBoolean.getValue();
		logger.debug(`createRenderer(): antialias → ${antialias}`);

		if ( rendererType === 'WebGPURenderer' ) {

			currentRenderer = new WebGPURenderer( { antialias: antialias, reversedDepthBuffer: true } );
			await currentRenderer.init();

		} else {

			currentRenderer = new THREE.WebGLRenderer( { antialias: antialias, reversedDepthBuffer: true } );

		}

		currentRenderer.shadowMap.enabled = shadowsBoolean.getValue();
		currentRenderer.shadowMap.type = parseFloat( shadowTypeSelect.getValue() );
		currentRenderer.toneMapping = parseFloat( toneMappingSelect.getValue() );
		currentRenderer.toneMappingExposure = toneMappingExposure.getValue();

		signals.rendererCreated.dispatch( currentRenderer );
		signals.rendererUpdated.dispatch();

	logger.debug('<<< Exiting createRenderer()');
	}

	createRenderer();


	// Signals

	signals.cameraResetted.add( function () {
	logger.debug('>>> Entering add()');

		const type = editor.camera.isOrthographicCamera ? 'orthographic' : 'perspective';

		cameraTypeSelect.setValue( type );
		logger.debug(`add(type=${type}): type → ${type}`);
		config.setKey( 'project/camera', type );

	} );

	signals.editorCleared.add( function () {

		currentRenderer.shadowMap.enabled = true;
		currentRenderer.shadowMap.type = THREE.PCFShadowMap;
		currentRenderer.toneMapping = THREE.NeutralToneMapping;
		currentRenderer.toneMappingExposure = 1;

		shadowsBoolean.setValue( currentRenderer.shadowMap.enabled );
		shadowTypeSelect.setValue( currentRenderer.shadowMap.type );
		toneMappingSelect.setValue( currentRenderer.toneMapping );
		toneMappingExposure.setValue( currentRenderer.toneMappingExposure );
		toneMappingExposure.setDisplay( currentRenderer.toneMapping === 0 ? 'none' : '' );

		signals.rendererUpdated.dispatch();

	} );

	signals.rendererUpdated.add( function () {

		config.setKey(
			'project/renderer/type', rendererTypeSelect.getValue(),
			'project/renderer/antialias', antialiasBoolean.getValue(),
			'project/renderer/shadows', shadowsBoolean.getValue(),
			'project/renderer/shadowType', parseFloat( shadowTypeSelect.getValue() ),
			'project/renderer/toneMapping', parseFloat( toneMappingSelect.getValue() ),
			'project/renderer/toneMappingExposure', toneMappingExposure.getValue()
		);

	} );

	logger.debug('<<< Exiting add()');
	return container;

}

export { SidebarProjectRenderer };
