import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Test, type TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RolService } from './rol.service.js';
import { Rol } from './entities/rol.entity.js';

type RepoMock = {
  create: jest.Mock;
  save: jest.Mock;
  find: jest.Mock;
  findOneBy: jest.Mock;
  remove: jest.Mock;
};

const ID = '550e8400-e29b-41d4-a716-446655440000';
const crearRol = (): Rol => ({ id_rol: ID, nombre: 'Rol_prueba', descripcion: 'Demo', estado: true });

describe('RolService (unitaria, sin BD)', () => {
  let service: RolService;
  let repo: RepoMock;

  beforeEach(async () => {
    repo = {
      create: jest.fn(), save: jest.fn(), find: jest.fn(),
      findOneBy: jest.fn(), remove: jest.fn(),
    };
    const modulo: TestingModule = await Test.createTestingModule({
      providers: [RolService, { provide: getRepositoryToken(Rol), useValue: repo }],
    }).compile();
    service = modulo.get(RolService);
  });

  it('create guarda un rol nuevo', async () => {
    repo.findOneBy.mockResolvedValue(null);
    repo.create.mockReturnValue(crearRol());
    repo.save.mockResolvedValue(crearRol());
    await expect(service.create({ nombre: 'Rol_prueba' })).resolves.toEqual(crearRol());
  });

  it('create rechaza un nombre duplicado con 409', async () => {
    repo.findOneBy.mockResolvedValue(crearRol());
    await expect(service.create({ nombre: 'Rol_prueba' })).rejects.toBeInstanceOf(ConflictException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('findAll devuelve la lista', async () => {
    repo.find.mockResolvedValue([crearRol()]);
    await expect(service.findAll()).resolves.toHaveLength(1);
  });

  it('findOne lanza 404 si no existe', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(ID)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('update modifica y guarda', async () => {
    repo.findOneBy.mockResolvedValue(crearRol());
    repo.save.mockImplementation(async (r) => r);
    await expect(service.update(ID, { descripcion: 'Nueva' })).resolves.toMatchObject({ descripcion: 'Nueva' });
  });

  it('remove elimina el rol existente', async () => {
    repo.findOneBy.mockResolvedValue(crearRol());
    await service.remove(ID);
    expect(repo.remove).toHaveBeenCalled();
  });

  it('remove lanza 404 si no existe', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.remove(ID)).rejects.toBeInstanceOf(NotFoundException);
  });
});
