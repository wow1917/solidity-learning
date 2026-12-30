import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("MyToken (MT) - approve & transferFrom", function () {
  it("signer1이 signer0의 자산 이동 권한을 받아 transferFrom으로 전송하고 잔액을 확인한다", async function () {
    const [signer0, signer1] = await ethers.getSigners();

    // 초기 발행량 1000 MT로 배포 (배포자인 signer0가 1000 MT 보유)
    const token = await ethers.deployContract("MyToken", [1000n]);
    await token.waitForDeployment();

    const amount = ethers.parseUnits("100", 18); // 100 MT

    const beforeBalance0 = await token.balanceOf(signer0.address);
    const beforeBalance1 = await token.balanceOf(signer1.address);

    // 1. approve: signer0 -> signer1에게 amount만큼 이동 권한 부여
    await (await token.connect(signer0).approve(signer1.address, amount)).wait();
    expect(await token.allowance(signer0.address, signer1.address)).to.equal(amount);

    // 2. transferFrom: signer1이 signer0의 MT 토큰을 signer1 자신에게 전송
    await (
      await token.connect(signer1).transferFrom(signer0.address, signer1.address, amount)
    ).wait();

    // 3. balance 확인
    const afterBalance0 = await token.balanceOf(signer0.address);
    const afterBalance1 = await token.balanceOf(signer1.address);

    expect(afterBalance0).to.equal(beforeBalance0 - amount);
    expect(afterBalance1).to.equal(beforeBalance1 + amount);
    expect(await token.allowance(signer0.address, signer1.address)).to.equal(0n);
  });
});
