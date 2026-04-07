import Konva from 'konva';
import { Vector2d } from 'konva/lib/types';

import { effect } from '@preact/signals-core';

import { STAGE_NAME } from '../../config/constants';
import {
  emit,
  getItemColumns,
  getItemGap,
  getItemRotationAngle,
  getModeValue,
  getPositionValue,
  getScaleValue,
  getSpreadByOpts,
  ItemConfig,
  ItemUpdatePayload,
  on,
  PlanoramaItem,
  setBackgroundConfig,
  setCreatorCurrentItemConfig,
  setCreatorItems,
  setDebug,
  setItemColumns,
  setItemGap,
  setItemRotationAngle,
  setModeValue,
  setOnCreatorEnd,
  setOnCreatorMove,
  setOnCreatorStart,
  setOnItemMouseClick,
  setOnItemMouseOut,
  setOnItemMouseOver,
  setOnSelectItems,
  setOnTransformChange,
  setOnTransformEnd,
  setOnTransformStart,
  setPositionValue,
  setScaleValue,
  setSpreadByOpts,
  SpreadByOpts,
  StageMode,
} from '../../state';
import { setCustomConsoleLog } from '../../utils/customConsoleLog';
import { setItemsLayer } from '../items';
import { setBackground } from './background';
import { setViewport } from './viewport';

import type { Planorama, PlanoramaConfig } from '../../../lib/types';
let stage: Konva.Stage;
export const setPlanorama = (config: PlanoramaConfig): Planorama => {
  const {
    stageContainer,
    itemsConfig,
    backgroundConfig,
    debug = false,
    onViewportChange,
    onViewModeChange,
    onItemMouseOver,
    onItemMouseOut,
    onItemMouseClick,
    onItemsSelected,
    onCreatorStart,
    onCreatorMove,
    onCreatorEnd,
    onTransformChange,
    onTransformEnd,
    onTransformStart,
  } = config;

  setCustomConsoleLog('Planorama', '', 'success');

  onItemMouseOver && setOnItemMouseOver(onItemMouseOver);
  onItemMouseOut && setOnItemMouseOut(onItemMouseOut);
  onItemMouseClick && setOnItemMouseClick(onItemMouseClick);
  onItemsSelected && setOnSelectItems(onItemsSelected);
  onCreatorStart && setOnCreatorStart(onCreatorStart);
  onCreatorMove && setOnCreatorMove(onCreatorMove);
  onCreatorEnd && setOnCreatorEnd(onCreatorEnd);
  onTransformChange && setOnTransformChange(onTransformChange);
  onTransformEnd && setOnTransformEnd(onTransformEnd);
  onTransformStart && setOnTransformStart(onTransformStart);

  setDebug(debug);
  setCreatorItems(itemsConfig);
  setBackgroundConfig(backgroundConfig || null);

  if (!stage) {
    stage = createStage(stageContainer);

    setViewport(stage, stageContainer);
    setBackground(stage);
    setItemsLayer(stage);

    effect(() => {
      onViewportChange?.({
        scale: getScaleValue(),
        position: getPositionValue(),
      });
    });

    // on mode change
    effect(() => {
      setStageDraggableWithMode(stage, onViewModeChange);
    });

    // export to image listener
    on('stage:action:exportToImage', (pixelRatio: number) => {
      exportStageToImage(stage, pixelRatio);
    });
  }

  return {
    stage,
    setStageScale: (scale: Vector2d) => setScaleValue(scale),
    setStageMode: (mode: StageMode) => setModeValue(mode),
    setStagePosition: (pos: Vector2d) => emit('viewport:action:centerOnPos', pos),
    centerStageOnObjectById: (id: string) => emit('viewport:action:centerOnItem', id),
    centerOnItems: (duration?: number) => emit('viewport:action:centerOnItems', duration),
    setXAlignment: (gap?: number) => emit('select:action:alignX', gap || getItemGap()),
    setYAlignment: (gap?: number) => emit('select:action:alignY', gap || getItemGap()),
    setAlignmentInCols: (cols?: number, gap?: number) =>
      emit('select:action:alignInCols', { cols: cols || getItemColumns(), gap: gap || getItemGap() }),
    spreadItemsByCircle: (spreadOpts?: SpreadByOpts) =>
      emit('select:action:spreadCircle', spreadOpts || getSpreadByOpts()),
    setRotation: (rotationAngle?: number) => emit('select:action:rotate', rotationAngle || getItemRotationAngle()),
    discardSelection: () => emit('select:action:discardSelection'),
    updateItemById: (itemId: string, updates: ItemUpdatePayload) =>
      emit('item:action:updateById', { ...updates, id: itemId }),
    selectItemsById: (ids: string[] | string) => emit('select:action:selectById', ids),
    exportAllItems: (callback: (items: PlanoramaItem[]) => void) => emit('item:action:exportAll', callback),
    importItems: (items: PlanoramaItem[]) => emit('item:action:importAll', items),
    deleteSelectedItems: () => emit('select:action:deleteSelectedItems'),
    cloneSelectedItems: () => emit('select:action:cloneSelectedItems'),
    setSpreadByOpts: (opts: SpreadByOpts) => setSpreadByOpts(opts),
    setCreatorCurrentItem: (config: ItemConfig) => setCreatorCurrentItemConfig(config),
    setGap: (gap: number) => {
      setItemGap(gap);
    },
    setColumns: (cols: number) => {
      setItemColumns(cols);
    },
    setRotationAngle: (angle: number) => {
      setItemRotationAngle(angle);
    },
    exportToImage: (pixelRatio: number = 1) => emit('stage:action:exportToImage', pixelRatio),
  };
};

function createStage(stageContainer: HTMLDivElement): Konva.Stage {
  return new Konva.Stage({
    container: stageContainer,
    width: stageContainer.offsetWidth,
    height: stageContainer.offsetHeight,
    draggable: true,
    dragBoundFunc: function (pos) {
      setPositionValue(pos);
      return this.getAbsolutePosition();
    },
    name: STAGE_NAME,
  });
}

export function setStageDraggableWithMode(stage: Konva.Stage, onViewModeChange?: (mode: StageMode) => void) {
  const mode = getModeValue();
  onViewModeChange?.(mode);
  stage.draggable(mode === 'viewport' ? true : false);
}

/**
 * Export stage to image and download as PNG
 * @param stage Konva Stage instance
 * @param pixelRatio Resolution multiplier (1, 2, 3, or 4)
 */
function exportStageToImage(stage: Konva.Stage, pixelRatio: number = 1) {
  console.log(pixelRatio);

  const dataURL = stage.toDataURL({
    pixelRatio,
  });

  const link = document.createElement('a');
  link.download = `planorama-export-${Date.now()}.png`;
  link.href = dataURL;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
