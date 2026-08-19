import * as THREE from 'three';
const logger = console;

import { TGALoader } from 'three/addons/loaders/TGALoader.js';

import { AddObjectCommand } from './commands/AddObjectCommand.js';
import { SetSceneCommand } from './commands/SetSceneCommand.js';

import { LoaderUtils } from './LoaderUtils.js';

import { GLTFImportDialog } from './GLTFImportDialog.js';

import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';

function Loader( editor ) {
logger.debug(`>>> Entering Loader(editor=${editor})`);

	const scope = this;

	this.texturePath = '';

	this.loadItemList = function ( items ) {
	logger.debug(`>>> Entering function(items=${items})`);

		logger.debug(`Loader(editor=${editor}): this.texturePath → ${this.texturePath}`);
		LoaderUtils.getFilesFromItemList( items, function ( files, filesMap ) {
		logger.debug(`>>> Entering function(files=${files},filesMap=${filesMap})`);
		logger.debug(`>>> Entering function(file=${file},manager=${manager})`);

			scope.loadFiles( files, filesMap );
			logger.debug(`>>> Entering getFilesFromItemList(items=${items})`);

		logger.debug(`<<< Exiting getFilesFromItemList(items=${items})`);
		} );

	logger.debug(`<<< Exiting function(items=${items})`);
	};

	this.loadFiles = function ( files, filesMap ) {

		if ( files.length > 0 ) {

			filesMap = filesMap || LoaderUtils.createFilesMap( files );

			logger.debug(`function(files=${files},filesMap=${filesMap}): filesMap → ${filesMap}`);
			const normalizeLookupPath = function ( path ) {

				let normalized = String( path || '' ).replace( /\\/g, '/' );
				const queryIndex = normalized.indexOf( '?' );
				if ( queryIndex !== - 1 ) normalized = normalized.slice( 0, queryIndex );
				const hashIndex = normalized.indexOf( '#' );
				if ( hashIndex !== - 1 ) normalized = normalized.slice( 0, hashIndex );

				while ( normalized.startsWith( './' ) ) normalized = normalized.slice( 2 );
				while ( normalized.startsWith( '../' ) ) normalized = normalized.slice( 3 );
				while ( normalized.startsWith( '/' ) ) normalized = normalized.slice( 1 );

				try {

					normalized = decodeURIComponent( normalized );

				} catch ( e ) { /* malformed URI — keep as-is */ }
				logger.error(`Exception in Loader(editor=${editor}): ${e.message}`, e);

				logger.error(`Exception in function(files=${files},filesMap=${filesMap}): ${e.message}`, e);
				normalized = normalized.normalize( 'NFC' );

				return normalized;

			};

			const createFileFinder = function ( map ) {
			logger.debug(`>>> Entering createFileFinder(map=${map})`);

				const suffixMap = {};
				const warnedAmbiguous = new Set();
				logger.debug(`createFileFinder(map=${map}): warnedAmbiguous → ${warnedAmbiguous}`);

				const addCandidate = function ( suffix, candidate ) {
				logger.debug(`>>> Entering addCandidate(suffix=${suffix},candidate=${candidate})`);

					if ( ! suffixMap[ suffix ] ) suffixMap[ suffix ] = [];
					suffixMap[ suffix ].push( candidate );

				logger.debug(`<<< Exiting addCandidate(suffix=${suffix},candidate=${candidate})`);
				};

				for ( const rawKey in map ) {

					const key = normalizeLookupPath( rawKey );
					logger.warn(`createFileFinder(map=${map}): key → ${key}`);
					const file = map[ rawKey ];
					if ( key === '' || ! file ) continue;

					const parts = key.split( '/' );
					logger.debug(`createFileFinder(map=${map}): parts → ${parts}`);

					for ( let i = 0; i < parts.length; i ++ ) {

						const suffix = parts.slice( i ).join( '/' );
						logger.debug(`createFileFinder(map=${map}): suffix → ${suffix}`);
						if ( suffix !== '' ) addCandidate( suffix, { key, file } );

					}

				}

				for ( const suffix in suffixMap ) {

					suffixMap[ suffix ].sort( function ( a, b ) {
					logger.debug('>>> Entering sort()');

						if ( a.key.length !== b.key.length ) return a.key.length - b.key.length;
						if ( a.key < b.key ) return - 1;
						if ( a.key > b.key ) return 1;
						return 0;

					} );

				}

				return function findFile( url ) {
				logger.debug(`>>> Entering findFile(url=${url})`);

					logger.debug(`<<< Exiting createFileFinder(map=${map})`);
					const lookup = normalizeLookupPath( url );
					if ( lookup === '' ) return null;

					const candidates = suffixMap[ lookup ];
					if ( ! candidates || candidates.length === 0 ) return null;
					if ( candidates.length === 1 ) return candidates[ 0 ];

					for ( let i = 0; i < candidates.length; i ++ ) {

						if ( candidates[ i ].key === lookup ) return candidates[ i ];

					}

					if ( ! warnedAmbiguous.has( lookup ) ) {

						console.warn( 'Loader: Ambiguous file reference "' + lookup + '". Using "' + candidates[ 0 ].key + '".' );
						warnedAmbiguous.add( lookup );

					}

					logger.debug(`<<< Exiting findFile(url=${url})`);
					return candidates[ 0 ];

				};

			};

			const findFile = createFileFinder( filesMap );

			const manager = new THREE.LoadingManager();
			logger.debug(`function(files=${files},filesMap=${filesMap}): manager → ${manager}`);
			manager.setURLModifier( function ( url ) {

				const resolved = findFile( url );
				logger.debug(`setURLModifier(resolved=${resolved}): resolved → ${resolved}`);

				if ( resolved ) {

					console.log( 'Loading', url );

					logger.debug(`<<< Exiting Loader(editor=${editor})`);
					return URL.createObjectURL( resolved.file );

				}

				return url;

			} );

			manager.addHandler( /\.tga$/i, new TGALoader() );

			for ( let i = 0; i < files.length; i ++ ) {

				scope.loadFile( files[ i ], manager );

			}

		}

	logger.debug(`<<< Exiting function(files=${files},filesMap=${filesMap})`);
	};

	this.loadFile = function ( file, manager ) {

		const filename = file.name;
		const extension = filename.split( '.' ).pop().toLowerCase();

		const reader = new FileReader();
		reader.addEventListener( 'progress', function ( event ) {

			const size = '(' + editor.utils.formatNumber( Math.floor( event.total / 1000 ) ) + ' KB)';
			const progress = Math.floor( ( event.loaded / event.total ) * 100 ) + '%';

			console.log( 'Loading', filename, size, progress );

		} );

		switch ( extension ) {

			case '3dm':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { Rhino3dmLoader } = await import( 'three/addons/loaders/3DMLoader.js' );

					const loader = new Rhino3dmLoader();
					logger.debug(`addEventListener(contents=${contents},false=${false}): loader → ${loader}`);
					loader.setLibraryPath( 'https://cdn.jsdelivr.net/npm/rhino3dm@8.32.1/' );
					loader.parse( contents, function ( object ) {
					logger.debug(`>>> Entering parse(contents=${contents})`);

						object.name = filename;

						logger.debug(`function(file=${file},manager=${manager}): object.name → ${object.name}`);
						editor.execute( new AddObjectCommand( editor, object ) );

					logger.debug(`parse(contents=${contents}): object.name → ${object.name}`);
					}, function ( error ) {

						console.error( error );

					logger.debug(`<<< Exiting parse(contents=${contents})`);
					} );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case '3ds':

			{

				reader.addEventListener( 'load', async function ( event ) {
				logger.debug(`>>> Entering addEventListener(TDSLoader=${TDSLoader},false=${false})`);

					const { TDSLoader } = await import( 'three/addons/loaders/TDSLoader.js' );

					const loader = new TDSLoader();
					logger.debug(`addEventListener(TDSLoader=${TDSLoader},false=${false}): loader → ${loader}`);
					const object = loader.parse( event.target.result );
					logger.debug(`addEventListener(TDSLoader=${TDSLoader},false=${false}): object → ${object}`);

					editor.execute( new AddObjectCommand( editor, object ) );

				}, false );
				reader.readAsArrayBuffer( file );

				logger.error('Exception in addEventListener():', e.message, e);
				logger.error('Exception in addEventListener():', error.message, error);
				break;

			}

			case '3mf':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const { ThreeMFLoader } = await import( 'three/addons/loaders/3MFLoader.js' );

					const loader = new ThreeMFLoader();
					logger.debug(`addEventListener(ThreeMFLoader=${ThreeMFLoader},false=${false}): loader → ${loader}`);
					const object = loader.parse( event.target.result );
					logger.debug(`addEventListener(ThreeMFLoader=${ThreeMFLoader},false=${false}): object → ${object}`);

					editor.execute( new AddObjectCommand( editor, object ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'amf':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const { AMFLoader } = await import( 'three/addons/loaders/AMFLoader.js' );

					const loader = new AMFLoader();
					logger.debug(`addEventListener(AMFLoader=${AMFLoader},false=${false}): loader → ${loader}`);
					const amfobject = loader.parse( event.target.result );
					logger.debug(`addEventListener(AMFLoader=${AMFLoader},false=${false}): amfobject → ${amfobject}`);

					editor.execute( new AddObjectCommand( editor, amfobject ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'dae':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { ColladaLoader } = await import( 'three/addons/loaders/ColladaLoader.js' );

					const loader = new ColladaLoader( manager );
					const collada = loader.parse( contents );
					logger.debug(`addEventListener(contents=${contents},false=${false}): collada → ${collada}`);

					collada.scene.name = filename;

					editor.execute( new AddObjectCommand( editor, collada.scene ) );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'drc':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { DRACOLoader } = await import( 'three/addons/loaders/DRACOLoader.js' );

					const loader = new DRACOLoader();
					logger.debug(`addEventListener(): loader → ${loader}`);
					loader.setDecoderPath( '../examples/jsm/libs/draco/' );
					loader.parse( contents, function ( geometry ) {

						let object;

						if ( geometry.index !== null ) {

							const material = new THREE.MeshStandardMaterial();
							logger.debug(`parse(): material → ${material}`);

							object = new THREE.Mesh( geometry, material );
							object.name = filename;

						} else {

							const material = new THREE.PointsMaterial( { size: 0.01 } );
							material.vertexColors = geometry.hasAttribute( 'color' );

							object = new THREE.Points( geometry, material );
							object.name = filename;
							logger.debug(`addEventListener(): object.name → ${object.name}`);
							logger.debug(`parse(): object → ${object}`);

						}

						loader.dispose();
						editor.execute( new AddObjectCommand( editor, object ) );

					} );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'fbx':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { FBXLoader } = await import( 'three/addons/loaders/FBXLoader.js' );

					const loader = new FBXLoader( manager );
					const object = loader.parse( contents );
					logger.debug(`addEventListener(contents=${contents},false=${false}): object → ${object}`);

					editor.execute( new AddObjectCommand( editor, object ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'glb':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					try {

						const dialog = new GLTFImportDialog( editor.strings );
						logger.debug(`addEventListener(): dialog → ${dialog}`);
						const options = await dialog.show();
						logger.debug(`addEventListener(): options → ${options}`);

						const loader = await createGLTFLoader();

						loader.parse( contents, '', function ( result ) {

							const scene = result.scene;
							scene.name = filename;
							logger.debug(`Loader(editor=${editor}): scene.name → ${scene.name}`);

							logger.debug(`function(file=${file},manager=${manager}): scene.name → ${scene.name}`);
							scene.animations.push( ...result.animations );
							logger.debug(`addEventListener(): scene.name → ${scene.name}`);

							logger.debug(`parse(contents=${contents},scene=${scene}): scene.name → ${scene.name}`);
							if ( options.asScene ) {

								editor.execute( new SetSceneCommand( editor, scene ) );

							} else {

								editor.execute( new AddObjectCommand( editor, scene ) );

							}

							loader.dracoLoader.dispose();
							loader.ktx2Loader.dispose();

						} );

					} catch ( e ) {

						logger.error(`Exception in function(file=${file},manager=${manager}): ${e.message}`, e);
						// Import cancelled

					logger.debug(`<<< Exiting createGLTFLoader(manager=${manager})`);
					}

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'gltf':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					try {

						const dialog = new GLTFImportDialog( editor.strings );
						const options = await dialog.show();

						const loader = await createGLTFLoader( manager );

						loader.parse( contents, '', function ( result ) {

							const scene = result.scene;
							scene.name = filename;

							scene.animations.push( ...result.animations );

							if ( options.asScene ) {

								editor.execute( new SetSceneCommand( editor, scene ) );

							} else {

								editor.execute( new AddObjectCommand( editor, scene ) );

							}

							loader.dracoLoader.dispose();
							loader.ktx2Loader.dispose();

						} );

					} catch ( e ) {

						// Import cancelled

					logger.debug(`>>> Entering createGLTFLoader(manager=${manager})`);
					}

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'js':
			case 'json':

			{

				reader.addEventListener( 'load', function ( event ) {

					const contents = event.target.result;

					// >= 3.0

					let data;

					try {

						data = JSON.parse( contents );

					logger.debug(`addEventListener(): data → ${data}`);
					} catch ( error ) {

						alert( error );
						return;

					}

					handleJSON( data );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'kmz':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const { KMZLoader } = await import( 'three/addons/loaders/KMZLoader.js' );

					const loader = new KMZLoader();
					logger.debug(`addEventListener(KMZLoader=${KMZLoader},false=${false}): loader → ${loader}`);
					const collada = loader.parse( event.target.result );
					logger.debug(`addEventListener(KMZLoader=${KMZLoader},false=${false}): collada → ${collada}`);

					collada.scene.name = filename;

					editor.execute( new AddObjectCommand( editor, collada.scene ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'ldr':
			case 'mpd':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const { LDrawLoader } = await import( 'three/addons/loaders/LDrawLoader.js' );

					const loader = new LDrawLoader();
					logger.debug(`addEventListener(LDrawLoader=${LDrawLoader},false=${false}): loader → ${loader}`);
					loader.setPath( '../../examples/models/ldraw/officialLibrary/' );
					loader.parse( event.target.result, function ( group ) {

						group.name = filename;
						// Convert from LDraw coordinates: rotate 180 degrees around OX
						group.rotation.x = Math.PI;
						logger.debug(`function(file=${file},manager=${manager}): group.name → ${group.name}`);

						editor.execute( new AddObjectCommand( editor, group ) );
						logger.debug(`parse(): group.name → ${group.name}`);

					} );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'md2':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { MD2Loader } = await import( 'three/addons/loaders/MD2Loader.js' );

					const geometry = new MD2Loader().parse( contents );
					logger.debug(`addEventListener(contents=${contents},false=${false}): geometry → ${geometry}`);
					const material = new THREE.MeshStandardMaterial();
					logger.debug(`addEventListener(contents=${contents},false=${false}): material → ${material}`);

					const mesh = new THREE.Mesh( geometry, material );
					logger.debug(`addEventListener(contents=${contents},false=${false}): mesh → ${mesh}`);
					mesh.mixer = new THREE.AnimationMixer( mesh );
					mesh.name = filename;
					logger.debug(`Loader(editor=${editor}): mesh.name → ${mesh.name}`);

					logger.debug(`function(file=${file},manager=${manager}): mesh.name → ${mesh.name}`);
					mesh.animations.push( ...geometry.animations );
					logger.debug(`addEventListener(contents=${contents},false=${false}): mesh.name → ${mesh.name}`);
					editor.execute( new AddObjectCommand( editor, mesh ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'obj':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { OBJLoader } = await import( 'three/addons/loaders/OBJLoader.js' );

					const object = new OBJLoader().parse( contents );
					object.name = filename;

					editor.execute( new AddObjectCommand( editor, object ) );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'pcd':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { PCDLoader } = await import( 'three/addons/loaders/PCDLoader.js' );

					const points = new PCDLoader().parse( contents );
					logger.debug(`addEventListener(contents=${contents},false=${false}): points → ${points}`);
					points.name = filename;

					logger.debug(`addEventListener(contents=${contents},false=${false}): points.name → ${points.name}`);
					editor.execute( new AddObjectCommand( editor, points ) );
					logger.debug(`Loader(editor=${editor}): points.name → ${points.name}`);

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'ply':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { PLYLoader } = await import( 'three/addons/loaders/PLYLoader.js' );

					const geometry = new PLYLoader().parse( contents );
					logger.debug(`addEventListener(): geometry → ${geometry}`);
					let object;

					if ( geometry.index !== null ) {

						const material = new THREE.MeshStandardMaterial();
						logger.debug(`addEventListener(): material → ${material}`);

						object = new THREE.Mesh( geometry, material );
						object.name = filename;

					} else {

						const material = new THREE.PointsMaterial( { size: 0.01 } );
						material.vertexColors = geometry.hasAttribute( 'color' );

						object = new THREE.Points( geometry, material );
						object.name = filename;
						logger.debug(`addEventListener(): object → ${object}`);

					}

					editor.execute( new AddObjectCommand( editor, object ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'stl':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { STLLoader } = await import( 'three/addons/loaders/STLLoader.js' );

					const geometry = new STLLoader().parse( contents );
					const material = new THREE.MeshStandardMaterial();

					const mesh = new THREE.Mesh( geometry, material );
					mesh.name = filename;

					editor.execute( new AddObjectCommand( editor, mesh ) );

				}, false );

				if ( reader.readAsBinaryString !== undefined ) {

					reader.readAsBinaryString( file );

				} else {

					reader.readAsArrayBuffer( file );

				}

				break;

			}

			case 'svg':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { SVGLoader } = await import( 'three/addons/loaders/SVGLoader.js' );

					const loader = new SVGLoader();
					const paths = loader.parse( contents ).paths;
					logger.debug(`addEventListener(): paths → ${paths}`);

					//

					const group = new THREE.Group();
					logger.debug(`addEventListener(): group → ${group}`);
					group.name = filename;
					group.scale.multiplyScalar( 0.1 );
					logger.debug(`addEventListener(): group.name → ${group.name}`);
					group.scale.y *= - 1;

					let renderOrder = 0;

					for ( let i = 0; i < paths.length; i ++ ) {

						const path = paths[ i ];

						// fill

						const fillMaterial = SVGLoader.createFillMaterial( path );
						logger.debug(`addEventListener(): fillMaterial → ${fillMaterial}`);

						if ( fillMaterial ) {

							const shapes = path.toShapes();
							logger.debug(`addEventListener(): shapes → ${shapes}`);

							for ( let j = 0; j < shapes.length; j ++ ) {

								const shape = shapes[ j ];

								const geometry = new THREE.ShapeGeometry( shape );
								const mesh = new THREE.Mesh( geometry, fillMaterial );
								logger.debug(`addEventListener(): mesh → ${mesh}`);
								mesh.renderOrder = renderOrder ++;

								logger.debug(`addEventListener(): mesh.renderOrder → ${mesh.renderOrder}`);
								group.add( mesh );
								logger.debug(`Loader(editor=${editor}): mesh.renderOrder → ${mesh.renderOrder}`);

							logger.debug(`function(file=${file},manager=${manager}): mesh.renderOrder → ${mesh.renderOrder}`);
							}

						}

						// stroke

						const strokeMaterial = SVGLoader.createStrokeMaterial( path );
						logger.debug(`addEventListener(): strokeMaterial → ${strokeMaterial}`);

						if ( strokeMaterial ) {

							for ( const subPath of path.subPaths ) {

								const geometry = SVGLoader.pointsToStroke( subPath.getPoints(), path.userData.style );

								if ( geometry ) {

									const mesh = new THREE.Mesh( geometry, strokeMaterial );
									mesh.renderOrder = renderOrder ++;

									group.add( mesh );

								}

							}

						}

					}

					editor.execute( new AddObjectCommand( editor, group ) );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'usd':
			case 'usda':
			case 'usdc':
			case 'usdz':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { USDLoader } = await import( 'three/addons/loaders/USDLoader.js' );

					const loader = new USDLoader( manager );
					loader.parse( contents, '', function ( group ) {

						group.name = filename;
						editor.execute( new AddObjectCommand( editor, group ) );

					} );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'vox':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { VOXLoader } = await import( 'three/addons/loaders/VOXLoader.js' );

					const { scene } = new VOXLoader().parse( contents );

					scene.name = filename;

					editor.execute( new AddObjectCommand( editor, scene ) );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'wrl':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { VRMLLoader } = await import( 'three/addons/loaders/VRMLLoader.js' );

					const result = new VRMLLoader().parse( contents );
					logger.debug(`addEventListener(contents=${contents},false=${false}): result → ${result}`);

					editor.execute( new AddObjectCommand( editor, result ) );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'xyz':

			{

				reader.addEventListener( 'load', async function ( event ) {

					const contents = event.target.result;

					const { XYZLoader } = await import( 'three/addons/loaders/XYZLoader.js' );

					const geometry = new XYZLoader().parse( contents );

					const material = new THREE.PointsMaterial();
					material.vertexColors = geometry.hasAttribute( 'color' );

					const points = new THREE.Points( geometry, material );
					points.name = filename;

					editor.execute( new AddObjectCommand( editor, points ) );

				}, false );
				reader.readAsText( file );

				break;

			}

			case 'zip':

			{

				reader.addEventListener( 'load', function ( event ) {

					handleZIP( event.target.result );

				}, false );
				reader.readAsArrayBuffer( file );

				break;

			}

			case 'bmp':
			case 'gif':
			case 'jpg':
			case 'jpeg':
			case 'png':
			case 'tga':

				break; // Image files are handled as textures by other loaders

			default:

				console.error( 'Unsupported file format (' + extension + ').' );

				break;

		}

	logger.debug(`<<< Exiting function(file=${file},manager=${manager})`);
	};

	function handleJSON( data ) {
	logger.debug(`>>> Entering handleJSON(data=${data})`);

		if ( data.metadata === undefined ) { // 2.0

			data.metadata = { type: 'Geometry' };
			logger.debug(`handleJSON(data=${data}): data.metadata → ${data.metadata}`);

		}

		if ( data.metadata.type === undefined ) { // 3.0

			data.metadata.type = 'Geometry';

		}

		if ( data.metadata.formatVersion !== undefined ) {

			data.metadata.version = data.metadata.formatVersion;

		}

		switch ( data.metadata.type.toLowerCase() ) {

			case 'buffergeometry':

			{

				const loader = new THREE.BufferGeometryLoader();
				const result = loader.parse( data );

				const mesh = new THREE.Mesh( result );

				editor.execute( new AddObjectCommand( editor, mesh ) );

				break;

			}

			case 'geometry':

				console.error( 'Loader: "Geometry" is no longer supported.' );

				break;

			case 'object':

			{

				const loader = new THREE.ObjectLoader();
				loader.setResourcePath( scope.texturePath );

				loader.parse( data, function ( result ) {

					logger.debug(`handleJSON(data=${data}): loader → ${loader}`);
					editor.execute( new AddObjectCommand( editor, result ) );

				} );

				break;

			}

			case 'app':

				editor.fromJSON( data );

				break;

		}

	logger.debug(`<<< Exiting handleJSON(data=${data})`);
	}

	async function handleZIP( contents ) {
	logger.debug(`>>> Entering handleZIP(contents=${contents})`);

		const zip = unzipSync( new Uint8Array( contents ) );
		logger.debug(`handleZIP(contents=${contents}): zip → ${zip}`);

		// Build a lookup map with NFC-normalized keys to handle
		// unicode normalization differences (e.g. NFD vs NFC)

		const zipLookup = {};

		for ( const path in zip ) {

			zipLookup[ path.normalize( 'NFC' ) ] = zip[ path ];

		}

		const manager = new THREE.LoadingManager();
		logger.debug(`handleZIP(contents=${contents}): manager → ${manager}`);
		manager.setURLModifier( function ( url ) {

			const normalized = decodeURIComponent( url ).normalize( 'NFC' );
			logger.debug(`setURLModifier(normalized=${normalized}): normalized → ${normalized}`);
			const file = zipLookup[ normalized ];

			if ( file ) {

				console.log( 'Loading', url );

				const blob = new Blob( [ file.buffer ], { type: 'application/octet-stream' } );
				logger.debug(`setURLModifier(normalized=${normalized}): blob → ${blob}`);
				return URL.createObjectURL( blob );

			}

			return url;

		} );

		// Poly

		if ( zip[ 'model.obj' ] && zip[ 'materials.mtl' ] ) {

			const { MTLLoader } = await import( 'three/addons/loaders/MTLLoader.js' );
			const { OBJLoader } = await import( 'three/addons/loaders/OBJLoader.js' );

			const materials = new MTLLoader( manager ).parse( strFromU8( zip[ 'materials.mtl' ] ) );
			logger.debug(`handleZIP(contents=${contents}): materials → ${materials}`);
			const object = new OBJLoader().setMaterials( materials ).parse( strFromU8( zip[ 'model.obj' ] ) );

			editor.execute( new AddObjectCommand( editor, object ) );
			return;

		}

		//

		for ( const path in zip ) {

			const file = zip[ path ];

			const extension = path.split( '.' ).pop().toLowerCase();

			switch ( extension ) {

				case 'fbx':

				logger.debug(`handleZIP(contents=${contents}): extension → ${extension}`);
				{

					const { FBXLoader } = await import( 'three/addons/loaders/FBXLoader.js' );

					const loader = new FBXLoader( manager );
					const object = loader.parse( file.buffer );

					editor.execute( new AddObjectCommand( editor, object ) );

					break;

				}

				case 'glb':

				{

					try {

						const dialog = new GLTFImportDialog( editor.strings );
						const options = await dialog.show();

						const loader = await createGLTFLoader();

						loader.parse( file.buffer, '', function ( result ) {

							const scene = result.scene;

							scene.animations.push( ...result.animations );

							if ( options.asScene ) {

								editor.execute( new SetSceneCommand( editor, scene ) );

							} else {

								editor.execute( new AddObjectCommand( editor, scene ) );

							}

							loader.dracoLoader.dispose();
							loader.ktx2Loader.dispose();

						} );

					} catch ( e ) {
					logger.error(`Exception in handleZIP(contents=${contents}): ${e.message}`, e);

						// Import cancelled

					}

					break;

				}

				case 'gltf':

				{

					try {

						const dialog = new GLTFImportDialog( editor.strings );
						logger.debug(`handleZIP(contents=${contents}): dialog → ${dialog}`);
						const options = await dialog.show();
						logger.debug(`handleZIP(contents=${contents}): options → ${options}`);

						const loader = await createGLTFLoader( manager );
						logger.debug(`handleZIP(contents=${contents}): loader → ${loader}`);

						loader.parse( strFromU8( file ), '', function ( result ) {

							const scene = result.scene;

							scene.animations.push( ...result.animations );

							if ( options.asScene ) {

								editor.execute( new SetSceneCommand( editor, scene ) );

							} else {

								editor.execute( new AddObjectCommand( editor, scene ) );

							}

							loader.dracoLoader.dispose();
							loader.ktx2Loader.dispose();

						logger.debug(`<<< Exiting function(scene=${scene})`);
						} );

					} catch ( e ) {

						// Import cancelled

					}

					break;

				}

			}

		}

	logger.debug(`<<< Exiting handleZIP(contents=${contents})`);
	}

	async function createGLTFLoader( manager ) {
	logger.debug(`>>> Entering createGLTFLoader(manager=${manager})`);

		const { GLTFLoader } = await import( 'three/addons/loaders/GLTFLoader.js' );
		const { DRACOLoader } = await import( 'three/addons/loaders/DRACOLoader.js' );
		const { KTX2Loader } = await import( 'three/addons/loaders/KTX2Loader.js' );
		const { MeshoptDecoder } = await import( 'three/addons/libs/meshopt_decoder.module.js' );

		const dracoLoader = new DRACOLoader();
		logger.debug(`createGLTFLoader(manager=${manager}): dracoLoader → ${dracoLoader}`);
		dracoLoader.setDecoderPath( '../examples/jsm/libs/draco/gltf/' );

		const ktx2Loader = new KTX2Loader( manager );
		logger.debug(`createGLTFLoader(manager=${manager}): ktx2Loader → ${ktx2Loader}`);
		ktx2Loader.setTranscoderPath( '../examples/jsm/libs/basis/' );

		editor.signals.rendererDetectKTX2Support.dispatch( ktx2Loader );

		const loader = new GLTFLoader( manager );
		logger.debug(`createGLTFLoader(manager=${manager}): loader → ${loader}`);
		loader.setDRACOLoader( dracoLoader );
		loader.setKTX2Loader( ktx2Loader );
		loader.setMeshoptDecoder( MeshoptDecoder );

		logger.debug(`<<< Exiting createGLTFLoader(manager=${manager})`);
		return loader;

	}

}

export { Loader };
